from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile, Activity, Team, LeaderboardEntry


class UserProfileSerializer(serializers.ModelSerializer):
    bmi = serializers.ReadOnlyField()

    class Meta:
        model = UserProfile
        fields = ['id', 'age', 'weight_kg', 'height_cm', 'fitness_goal', 'bmi', 'created_at']


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'password', 'profile']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        UserProfile.objects.create(user=user)
        return user


class ActivitySerializer(serializers.ModelSerializer):
    username = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = Activity
        fields = [
            'id', 'user', 'username', 'activity_type', 'duration_minutes',
            'calories_burned', 'distance_km', 'notes', 'date', 'created_at'
        ]
        read_only_fields = ['user', 'created_at']


class TeamSerializer(serializers.ModelSerializer):
    members = UserSerializer(many=True, read_only=True)
    member_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=User.objects.all(), write_only=True, source='members', required=False
    )
    created_by_username = serializers.ReadOnlyField(source='created_by.username')
    total_points = serializers.ReadOnlyField()

    class Meta:
        model = Team
        fields = [
            'id', 'name', 'description', 'members', 'member_ids',
            'created_by', 'created_by_username', 'total_points', 'created_at'
        ]
        read_only_fields = ['created_by', 'created_at']


class LeaderboardEntrySerializer(serializers.ModelSerializer):
    username = serializers.ReadOnlyField(source='user.username')
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = LeaderboardEntry
        fields = [
            'id', 'user', 'username', 'full_name', 'points',
            'week_start', 'activities_count', 'total_minutes', 'total_calories', 'updated_at'
        ]
        read_only_fields = ['updated_at']

    def get_full_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}".strip() or obj.user.username
