"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Trophy,
  Flame,
  Star,
  Clock,
  ChevronRight,
  Sparkles,
  GraduationCap,
  Target,
  Zap,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { learningModules } from "@/data/modules";

const difficultyColors = {
  Beginner: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Intermediate: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  Advanced: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
};

export default function LearnPage() {
  const [progress, setProgress] = useState({});
  const [totalXP, setTotalXP] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("fortified-learn-progress");
      if (saved) {
        const parsed = JSON.parse(saved);
        setProgress(parsed);
      }

      const xp = parseInt(localStorage.getItem("fortified-xp") || "0");
      setTotalXP(xp);

      const savedStreak = parseInt(localStorage.getItem("fortified-streak") || "0");
      setStreak(savedStreak);
    }
  }, []);

  const completedCount = Object.values(progress).filter(
    (p) => p.quizCompleted
  ).length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold gradient-title">Learning Modules</h1>
        <p className="text-muted-foreground mt-1">
          Master financial literacy through interactive quizzes, challenges, and short videos.
        </p>
      </div>

      {/* Gamification Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-[#ffb800]/5 border-[#ffb800]/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#ffb800]/80">Total XP</p>
                <p className="text-2xl font-bold text-[#ffb800] font-[family-name:var(--font-display)]">{totalXP}</p>
              </div>
              <div className="p-2 bg-[#ffb800]/10 rounded-full">
                <Star className="h-5 w-5 text-[#ffb800]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#ff2d78]/5 border-[#ff2d78]/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#ff2d78]/80">Streak</p>
                <p className="text-2xl font-bold text-[#ff2d78] font-[family-name:var(--font-display)]">{streak} 🔥</p>
              </div>
              <div className="p-2 bg-[#ff2d78]/10 rounded-full">
                <Flame className="h-5 w-5 text-[#ff2d78]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#00ff88]/5 border-[#00ff88]/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#00ff88]/80">Completed</p>
                <p className="text-2xl font-bold text-[#00ff88] font-[family-name:var(--font-display)]">
                  {completedCount}/{learningModules.length}
                </p>
              </div>
              <div className="p-2 bg-[#00ff88]/10 rounded-full">
                <Trophy className="h-5 w-5 text-[#00ff88]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#bf5af2]/5 border-[#bf5af2]/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#bf5af2]/80">Level</p>
                <p className="text-2xl font-bold text-[#bf5af2] font-[family-name:var(--font-display)]">
                  {totalXP < 200 ? "Rookie" : totalXP < 500 ? "Explorer" : "Pro"}
                </p>
              </div>
              <div className="p-2 bg-[#bf5af2]/10 rounded-full">
                <Sparkles className="h-5 w-5 text-[#bf5af2]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overall Progress */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-sm text-muted-foreground">
              {completedCount} of {learningModules.length} modules completed
            </span>
          </div>
          <Progress
            value={(completedCount / learningModules.length) * 100}
            className="h-3 [&>div]:bg-gradient-to-r [&>div]:from-[#00e5ff] [&>div]:to-[#bf5af2]"
          />
        </CardContent>
      </Card>

      {/* Module Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {learningModules.map((module) => {
          const moduleProgress = progress[module.id] || {};
          const isCompleted = moduleProgress.quizCompleted;
          const quizScore = moduleProgress.quizScore;
          const challengeCompleted = moduleProgress.challengeCompleted;

          return (
            <Link key={module.id} href={`/learn/${module.id}`}>
              <Card
                className={cn(
                  "hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer h-full",
                  isCompleted && "ring-2 ring-[#00ff88]"
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div
                      className="p-3 rounded-xl"
                      style={{ backgroundColor: module.color + "20" }}
                    >
                      <GraduationCap
                        className="h-6 w-6"
                        style={{ color: module.color }}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Badge className={cn("text-xs", difficultyColors[module.difficulty])}>
                        {module.difficulty}
                      </Badge>
                      {isCompleted && (
                        <Badge className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                          ✅ Done
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardTitle className="text-lg mt-3">{module.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {module.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  {/* Meta Info */}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {module.estimatedTime}
                    </div>
                    <div className="flex items-center gap-1">
                      <Zap className="h-3.5 w-3.5" />
                      {module.xpReward} XP
                    </div>
                    <div className="flex items-center gap-1">
                      <Target className="h-3.5 w-3.5" />
                      {module.quiz.length} questions
                    </div>
                  </div>

                  {/* Quiz Score */}
                  {quizScore !== undefined && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">Quiz Score:</span>
                      <span className={cn("font-semibold", quizScore >= 75 ? "text-green-600" : quizScore >= 50 ? "text-yellow-600" : "text-red-600")}>
                        {quizScore}%
                      </span>
                    </div>
                  )}

                  {/* CTA */}
                  <div className="flex items-center justify-between pt-2 border-t border-border/50">
                    <span className="text-sm font-medium text-[#00e5ff]">
                      {isCompleted ? "Review Module" : "Start Learning"}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#00e5ff]" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
