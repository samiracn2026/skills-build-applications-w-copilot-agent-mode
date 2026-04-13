"""
Health tips engine for OctoFit Tracker.
Generates personalized tips based on a user's activity history and profile.
"""
from datetime import date, timedelta
from collections import Counter


def get_health_tips(user):
    """
    Analyze a user's activity history and profile, then return personalized tips.
    Returns a list of tip dicts: {category, tip, priority}
    """
    tips = []

    # Gather recent activity data (last 30 days)
    thirty_days_ago = date.today() - timedelta(days=30)
    seven_days_ago = date.today() - timedelta(days=7)

    recent_activities = user.activities.filter(date__gte=thirty_days_ago).order_by('date')
    this_week_activities = user.activities.filter(date__gte=seven_days_ago)

    activity_count_30d = recent_activities.count()
    activity_count_7d = this_week_activities.count()

    activity_types = list(recent_activities.values_list('activity_type', flat=True))
    type_counts = Counter(activity_types)

    total_minutes_30d = sum(a.duration_minutes for a in recent_activities)
    total_calories_30d = sum(a.calories_burned for a in recent_activities)
    avg_duration = total_minutes_30d / activity_count_30d if activity_count_30d > 0 else 0

    # --- Activity frequency tips ---
    if activity_count_7d == 0:
        tips.append({
            'category': 'Motivation',
            'tip': "You haven't logged any activity this week. Even a 20-minute walk counts — start small and build momentum!",
            'priority': 'high'
        })
    elif activity_count_7d < 3:
        tips.append({
            'category': 'Frequency',
            'tip': f"You've logged {activity_count_7d} workout(s) this week. Aim for at least 3 sessions per week for meaningful fitness progress.",
            'priority': 'medium'
        })
    else:
        tips.append({
            'category': 'Consistency',
            'tip': f"Great consistency this week with {activity_count_7d} workouts! Keep it up to build a lasting habit.",
            'priority': 'low'
        })

    # --- Activity variety tips ---
    has_cardio = any(t in type_counts for t in ['running', 'walking', 'cycling', 'swimming', 'hiit'])
    has_strength = 'strength_training' in type_counts
    has_flexibility = 'yoga' in type_counts

    if not has_cardio:
        tips.append({
            'category': 'Cardio',
            'tip': "No cardio in the last 30 days. Try adding running, cycling, or swimming to improve heart health and endurance.",
            'priority': 'high'
        })
    if not has_strength:
        tips.append({
            'category': 'Strength',
            'tip': "No strength training logged recently. Resistance training 2x/week helps build muscle, boost metabolism, and protect bones.",
            'priority': 'medium'
        })
    if not has_flexibility:
        tips.append({
            'category': 'Flexibility',
            'tip': "Consider adding yoga or stretching sessions. Flexibility training reduces injury risk and improves recovery.",
            'priority': 'low'
        })

    # --- Duration tips ---
    if activity_count_30d > 0 and avg_duration < 20:
        tips.append({
            'category': 'Duration',
            'tip': f"Your average workout is {avg_duration:.0f} minutes. Try extending sessions to at least 30 minutes for better cardiovascular benefits.",
            'priority': 'medium'
        })
    elif avg_duration > 90:
        tips.append({
            'category': 'Recovery',
            'tip': f"Your average workout is {avg_duration:.0f} minutes — very impressive! Make sure to include rest days to allow muscle repair.",
            'priority': 'medium'
        })

    # --- Profile-based tips ---
    try:
        profile = user.profile
        bmi = profile.bmi

        if bmi is not None:
            if bmi < 18.5:
                tips.append({
                    'category': 'Nutrition',
                    'tip': "Your BMI suggests you may be underweight. Focus on strength training and a calorie-surplus diet rich in protein to build healthy mass.",
                    'priority': 'high'
                })
            elif 25 <= bmi < 30:
                tips.append({
                    'category': 'Nutrition',
                    'tip': "Your BMI is in the overweight range. Combining regular cardio with a balanced diet (250–500 calorie deficit) can help you reach a healthy weight.",
                    'priority': 'medium'
                })
            elif bmi >= 30:
                tips.append({
                    'category': 'Nutrition',
                    'tip': "Consider consulting a healthcare provider to set a safe weight-loss plan. Low-impact activities like walking or swimming are great starting points.",
                    'priority': 'high'
                })

        # Goal-specific tips
        if profile.fitness_goal == 'weight_loss':
            if total_calories_30d < 5000:
                tips.append({
                    'category': 'Weight Loss',
                    'tip': "For weight loss, aim to burn at least 1,500–2,000 calories through exercise per week. Add more cardio sessions to close the gap.",
                    'priority': 'medium'
                })
        elif profile.fitness_goal == 'muscle_gain':
            if not has_strength:
                tips.append({
                    'category': 'Muscle Gain',
                    'tip': "Your goal is muscle gain but no strength training is logged. Prioritize resistance training 3–4x per week with progressive overload.",
                    'priority': 'high'
                })
        elif profile.fitness_goal == 'endurance':
            cardio_count = sum(type_counts.get(t, 0) for t in ['running', 'cycling', 'swimming'])
            if cardio_count < 8:
                tips.append({
                    'category': 'Endurance',
                    'tip': "For endurance goals, aim for 3–5 cardio sessions per week and gradually increase distance or duration by 10% each week.",
                    'priority': 'medium'
                })

    except Exception:
        pass

    # --- Hydration & rest tip (universal) ---
    tips.append({
        'category': 'Hydration',
        'tip': "Drink at least 8 glasses (2 liters) of water daily. Proper hydration improves performance, recovery, and energy levels.",
        'priority': 'low'
    })

    # --- Trending tip based on dominant activity ---
    if type_counts:
        top_activity = type_counts.most_common(1)[0][0]
        activity_tips = {
            'running': "You love running! To avoid injury, follow the 10% rule: never increase your weekly mileage by more than 10%.",
            'walking': "Walking is fantastic for health! Try interval walking (alternate fast and slow pace) to increase calorie burn.",
            'cycling': "Great cycling sessions! Mix in hill climbs or higher resistance intervals to build leg strength and boost cardio.",
            'swimming': "Swimming is a full-body workout. Try different strokes (freestyle, backstroke, breaststroke) to work different muscle groups.",
            'strength_training': "Consistent strength training! Ensure you're progressively overloading (adding weight/reps) to continue making gains.",
            'yoga': "Regular yoga practice! Complement it with some cardio to maximize overall fitness and cardiovascular health.",
            'hiit': "HIIT is highly effective! Limit sessions to 3x/week and allow at least 48 hours between sessions to prevent overtraining.",
            'other': "Keep exploring different activities! Variety keeps fitness fun and works different muscle groups.",
        }
        tip_text = activity_tips.get(top_activity, "Keep up the great work with your fitness routine!")
        tips.append({
            'category': 'Activity Tip',
            'tip': tip_text,
            'priority': 'low'
        })

    # Sort: high priority first
    priority_order = {'high': 0, 'medium': 1, 'low': 2}
    tips.sort(key=lambda t: priority_order.get(t['priority'], 2))

    return tips
