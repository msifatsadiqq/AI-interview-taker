"use server";

import { db } from "@/firebase/admin";

/**
 * Get comprehensive dashboard analytics
 */
export async function getDashboardAnalytics(
  userId: string
): Promise<AnalyticsData> {
  try {
    // Get all completed interviews
    const interviewsSnapshot = await db
      .collection("interviews")
      .where("userId", "==", userId)
      .where("finalized", "==", true)
      .orderBy("createdAt", "desc")
      .get();

    const interviews = interviewsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Interview[];

    // Get all feedback for these interviews
    const feedbackSnapshot = await db
      .collection("feedback")
      .where("userId", "==", userId)
      .get();

    const feedbackMap = new Map<string, Feedback>();
    feedbackSnapshot.docs.forEach((doc) => {
      const feedback = { id: doc.id, ...doc.data() } as Feedback;
      feedbackMap.set(feedback.interviewId, feedback);
    });

    // Calculate statistics
    const totalInterviews = interviews.length;
    const completedInterviews = interviews.filter((i) =>
      feedbackMap.has(i.id)
    ).length;

    // Calculate average score
    const scores = Array.from(feedbackMap.values()).map((f) => f.totalScore);
    const averageScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;

    // Calculate last month's data
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);

    const lastMonthInterviews = interviews.filter((interview) => {
      const interviewDate = new Date(interview.createdAt);
      return interviewDate >= lastMonth && interviewDate < now;
    }).length;

    const twoMonthsAgoInterviews = interviews.filter((interview) => {
      const interviewDate = new Date(interview.createdAt);
      return interviewDate >= twoMonthsAgo && interviewDate < lastMonth;
    }).length;

    const lastMonthChange =
      twoMonthsAgoInterviews > 0
        ? Math.round(
            ((lastMonthInterviews - twoMonthsAgoInterviews) /
              twoMonthsAgoInterviews) *
              100
          )
        : 0;

    // Calculate improvement rate (comparing first half vs second half of interviews)
    const midPoint = Math.floor(scores.length / 2);
    const firstHalfAvg =
      scores.length > 0
        ? scores.slice(0, midPoint).reduce((a, b) => a + b, 0) / midPoint || 0
        : 0;
    const secondHalfAvg =
      scores.length > midPoint
        ? scores.slice(midPoint).reduce((a, b) => a + b, 0) /
            (scores.length - midPoint) || 0
        : 0;
    const improvementRate =
      firstHalfAvg > 0
        ? Math.round(((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100)
        : 0;

    // Calculate skill progress
    const skillScores = new Map<
      string,
      { scores: number[]; interviews: number }
    >();

    feedbackMap.forEach((feedback) => {
      feedback.categoryScores.forEach((category) => {
        if (!skillScores.has(category.name)) {
          skillScores.set(category.name, { scores: [], interviews: 0 });
        }
        const skill = skillScores.get(category.name)!;
        skill.scores.push(category.score);
        skill.interviews++;
      });
    });

    const skillProgress: SkillProgress[] = Array.from(skillScores.entries())
      .map(([skillName, data]) => {
        const averageScore = Math.round(
          data.scores.reduce((a, b) => a + b, 0) / data.scores.length
        );

        // Determine trend based on first half vs second half
        const skillMidPoint = Math.floor(data.scores.length / 2);
        const firstHalf =
          data.scores.slice(0, skillMidPoint).reduce((a, b) => a + b, 0) /
            skillMidPoint || 0;
        const secondHalf =
          data.scores.slice(skillMidPoint).reduce((a, b) => a + b, 0) /
            (data.scores.length - skillMidPoint) || 0;

        let trend: "up" | "down" | "stable" = "stable";
        if (secondHalf > firstHalf + 5) trend = "up";
        else if (secondHalf < firstHalf - 5) trend = "down";

        return {
          skillName,
          averageScore,
          trend,
          interviews: data.interviews,
        };
      })
      .sort((a, b) => b.averageScore - a.averageScore);

    // Get recent interviews with feedback
    const recentInterviews: InterviewHistoryItem[] = interviews
      .slice(0, 10)
      .map((interview) => ({
        ...interview,
        feedback: feedbackMap.get(interview.id),
        status: feedbackMap.has(interview.id)
          ? ("completed" as const)
          : ("pending" as const),
      }));

    // Score history (last 10 interviews)
    const scoreHistory = interviews
      .slice(0, 10)
      .reverse()
      .map((interview) => {
        const feedback = feedbackMap.get(interview.id);
        return {
          date: interview.createdAt,
          score: feedback?.totalScore || 0,
        };
      })
      .filter((item) => item.score > 0);

    const stats: DashboardStats = {
      totalInterviews,
      completedInterviews,
      averageScore,
      improvementRate,
      lastMonthInterviews,
      lastMonthChange,
    };

    return {
      stats,
      skillProgress,
      recentInterviews,
      scoreHistory,
    };
  } catch (error) {
    console.error("Error fetching dashboard analytics:", error);
    // Return empty data on error
    return {
      stats: {
        totalInterviews: 0,
        completedInterviews: 0,
        averageScore: 0,
        improvementRate: 0,
        lastMonthInterviews: 0,
        lastMonthChange: 0,
      },
      skillProgress: [],
      recentInterviews: [],
      scoreHistory: [],
    };
  }
}

/**
 * Get detailed interview history with filtering and pagination
 */
export async function getInterviewHistory(
  params: GetInterviewHistoryParams
): Promise<{ interviews: InterviewHistoryItem[]; total: number }> {
  const {
    userId,
    limit = 10,
    offset = 0,
    status,
    sortBy = "date",
    sortOrder = "desc",
  } = params;

  try {
    let query = db
      .collection("interviews")
      .where("userId", "==", userId);

    // Apply status filter if provided
    if (status === "completed") {
      query = query.where("finalized", "==", true);
    } else if (status === "pending") {
      query = query.where("finalized", "==", false);
    }

    // Get total count
    const countSnapshot = await query.get();
    const total = countSnapshot.size;

    // Apply sorting
    if (sortBy === "date") {
      query = query.orderBy("createdAt", sortOrder);
    }

    // Apply pagination
    const snapshot = await query.limit(limit).offset(offset).get();

    const interviews = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Interview[];

    // Get feedback for these interviews
    const feedbackSnapshot = await db
      .collection("feedback")
      .where("userId", "==", userId)
      .get();

    const feedbackMap = new Map<string, Feedback>();
    feedbackSnapshot.docs.forEach((doc) => {
      const feedback = { id: doc.id, ...doc.data() } as Feedback;
      feedbackMap.set(feedback.interviewId, feedback);
    });

    // Combine interviews with feedback
    const interviewHistory: InterviewHistoryItem[] = interviews.map(
      (interview) => {
        const feedback = feedbackMap.get(interview.id);
        return {
          ...interview,
          feedback,
          status: feedback ? ("completed" as const) : ("pending" as const),
        };
      }
    );

    // Sort by score if requested
    if (sortBy === "score") {
      interviewHistory.sort((a, b) => {
        const scoreA = a.feedback?.totalScore || 0;
        const scoreB = b.feedback?.totalScore || 0;
        return sortOrder === "asc" ? scoreA - scoreB : scoreB - scoreA;
      });
    }

    return { interviews: interviewHistory, total };
  } catch (error) {
    console.error("Error fetching interview history:", error);
    return { interviews: [], total: 0 };
  }
}
