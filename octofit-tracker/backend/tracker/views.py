from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.db.models import Sum
from datetime import date, timedelta

from .models import UserProfile, Activity, Team, LeaderboardEntry
from .serializers import (
    UserSerializer, UserProfileSerializer,
    ActivitySerializer, TeamSerializer, LeaderboardEntrySerializer
)
from .health_tips import get_health_tips


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    @action(detail=False, methods=['post'])
    def login(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        user = authenticate(username=username, password=password)
        if user:
            serializer = self.get_serializer(user)
            return Response({'user': serializer.data, 'message': 'Login successful'})
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

    @action(detail=True, methods=['get'])
    def health_tips(self, request, pk=None):
        user = self.get_object()
        tips = get_health_tips(user)
        return Response({'user': user.username, 'tips': tips})

    @action(detail=True, methods=['get'])
    def stats(self, request, pk=None):
        user = self.get_object()
        thirty_days_ago = date.today() - timedelta(days=30)
        seven_days_ago = date.today() - timedelta(days=7)

        activities_30d = user.activities.filter(date__gte=thirty_days_ago)
        activities_7d = user.activities.filter(date__gte=seven_days_ago)

        stats = {
            'total_activities_30d': activities_30d.count(),
            'total_activities_7d': activities_7d.count(),
            'total_minutes_30d': activities_30d.aggregate(Sum('duration_minutes'))['duration_minutes__sum'] or 0,
            'total_calories_30d': activities_30d.aggregate(Sum('calories_burned'))['calories_burned__sum'] or 0,
            'total_distance_30d': activities_30d.aggregate(Sum('distance_km'))['distance_km__sum'] or 0,
            'activity_breakdown': {},
        }

        # Activity type breakdown
        for activity in activities_30d:
            atype = activity.activity_type
            if atype not in stats['activity_breakdown']:
                stats['activity_breakdown'][atype] = {'count': 0, 'minutes': 0, 'calories': 0}
            stats['activity_breakdown'][atype]['count'] += 1
            stats['activity_breakdown'][atype]['minutes'] += activity.duration_minutes
            stats['activity_breakdown'][atype]['calories'] += activity.calories_burned

        return Response(stats)


class UserProfileViewSet(viewsets.ModelViewSet):
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileSerializer

    def get_queryset(self):
        user_id = self.request.query_params.get('user_id')
        if user_id:
            return UserProfile.objects.filter(user_id=user_id)
        return super().get_queryset()


class ActivityViewSet(viewsets.ModelViewSet):
    queryset = Activity.objects.all()
    serializer_class = ActivitySerializer

    def get_queryset(self):
        queryset = Activity.objects.all()
        user_id = self.request.query_params.get('user_id')
        activity_type = self.request.query_params.get('type')
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')

        if user_id:
            queryset = queryset.filter(user_id=user_id)
        if activity_type:
            queryset = queryset.filter(activity_type=activity_type)
        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)

        return queryset

    def perform_create(self, serializer):
        user_id = self.request.data.get('user')
        user = User.objects.get(id=user_id)
        activity = serializer.save(user=user)
        self._update_leaderboard(user, activity)

    def _update_leaderboard(self, user, activity):
        # Calculate the Monday of the activity's week
        activity_date = activity.date
        week_start = activity_date - timedelta(days=activity_date.weekday())

        entry, _ = LeaderboardEntry.objects.get_or_create(
            user=user,
            week_start=week_start,
            defaults={'points': 0, 'activities_count': 0, 'total_minutes': 0, 'total_calories': 0}
        )

        # Points: 1 per minute + 1 per 10 calories
        points_earned = activity.duration_minutes + (activity.calories_burned // 10)
        entry.points += points_earned
        entry.activities_count += 1
        entry.total_minutes += activity.duration_minutes
        entry.total_calories += activity.calories_burned
        entry.save()


class TeamViewSet(viewsets.ModelViewSet):
    queryset = Team.objects.all()
    serializer_class = TeamSerializer

    def perform_create(self, serializer):
        user_id = self.request.data.get('created_by')
        user = User.objects.get(id=user_id) if user_id else None
        serializer.save(created_by=user)

    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        team = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            team.members.add(user)
            return Response({'message': f'{user.username} joined {team.name}'})
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'])
    def leave(self, request, pk=None):
        team = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            team.members.remove(user)
            return Response({'message': f'{user.username} left {team.name}'})
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class LeaderboardViewSet(viewsets.ModelViewSet):
    queryset = LeaderboardEntry.objects.all()
    serializer_class = LeaderboardEntrySerializer

    def get_queryset(self):
        queryset = LeaderboardEntry.objects.all()
        week_start = self.request.query_params.get('week_start')
        user_id = self.request.query_params.get('user_id')

        if week_start:
            queryset = queryset.filter(week_start=week_start)
        if user_id:
            queryset = queryset.filter(user_id=user_id)

        return queryset.order_by('-points')

    @action(detail=False, methods=['get'])
    def current_week(self, request):
        today = date.today()
        week_start = today - timedelta(days=today.weekday())
        entries = LeaderboardEntry.objects.filter(week_start=week_start).order_by('-points')
        serializer = self.get_serializer(entries, many=True)
        return Response({'week_start': week_start, 'entries': serializer.data})
