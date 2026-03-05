"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Play,
  Trophy,
  Target,
  Zap,
  BookOpen,
  ListChecks,
  RotateCcw,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { learningModules } from "@/data/modules";

export default function ModulePage({ params }) {
  const { moduleId } = use(params);
  const router = useRouter();
  const module = learningModules.find((m) => m.id === moduleId);

  const [activeTab, setActiveTab] = useState("learn");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [challengeSteps, setChallengeSteps] = useState([]);
  const [xpEarned, setXpEarned] = useState(0);

  useEffect(() => {
    if (!module) return;
    // Load saved progress
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("fortified-learn-progress");
      if (saved) {
        const parsed = JSON.parse(saved);
        const moduleData = parsed[moduleId] || {};
        if (moduleData.quizCompleted) {
          setQuizCompleted(true);
          setQuizScore(moduleData.quizScore || 0);
        }
        if (moduleData.challengeSteps) {
          setChallengeSteps(moduleData.challengeSteps);
        }
      }
    }
  }, [module, moduleId]);

  if (!module) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold mb-4">Module not found</h1>
        <Link href="/learn">
          <Button>Back to Modules</Button>
        </Link>
      </div>
    );
  }

  const saveProgress = (data) => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("fortified-learn-progress");
    const allProgress = saved ? JSON.parse(saved) : {};
    allProgress[moduleId] = { ...allProgress[moduleId], ...data };
    localStorage.setItem("fortified-learn-progress", JSON.stringify(allProgress));
  };

  const handleAnswer = (index) => {
    if (showResult) return;
    setSelectedAnswer(index);
    setShowResult(true);

    if (index === module.quiz[currentQuestion].correctIndex) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < module.quiz.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      // Quiz complete
      const scorePercent = Math.round(
        ((quizScore + (selectedAnswer === module.quiz[currentQuestion].correctIndex ? 1 : 0)) /
          module.quiz.length) *
          100
      );
      const finalScore = selectedAnswer === module.quiz[currentQuestion].correctIndex
        ? quizScore + 1
        : quizScore;
      const finalPercent = Math.round((finalScore / module.quiz.length) * 100);
      
      setQuizCompleted(true);
      setQuizScore(finalPercent);

      // Award XP
      const earned = Math.round((finalPercent / 100) * module.xpReward);
      setXpEarned(earned);

      const currentXP = parseInt(localStorage.getItem("fortified-xp") || "0");
      localStorage.setItem("fortified-xp", (currentXP + earned).toString());

      // Update streak
      const lastDate = localStorage.getItem("fortified-last-learn");
      const today = new Date().toDateString();
      if (lastDate !== today) {
        const currentStreak = parseInt(localStorage.getItem("fortified-streak") || "0");
        localStorage.setItem("fortified-streak", (currentStreak + 1).toString());
        localStorage.setItem("fortified-last-learn", today);
      }

      saveProgress({ quizCompleted: true, quizScore: finalPercent });
    }
  };

  const handleRetakeQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setQuizScore(0);
    setQuizCompleted(false);
    setXpEarned(0);
  };

  const handleChallengeToggle = (index) => {
    const newSteps = [...challengeSteps];
    if (newSteps.includes(index)) {
      newSteps.splice(newSteps.indexOf(index), 1);
    } else {
      newSteps.push(index);
    }
    setChallengeSteps(newSteps);
    saveProgress({
      challengeSteps: newSteps,
      challengeCompleted: newSteps.length === module.challenge.steps.length,
    });
  };

  const tabs = [
    { id: "learn", label: "Learn", icon: BookOpen },
    { id: "quiz", label: "Quiz", icon: Target },
    { id: "challenge", label: "Challenge", icon: ListChecks },
  ];

  return (
    <div className="space-y-6">
      {/* Back Button & Header */}
      <div className="flex items-center gap-4">
        <Link href="/learn">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{module.title}</h1>
          <p className="text-muted-foreground text-sm">{module.description}</p>
        </div>
        <Badge
          className="text-sm px-3 py-1"
          style={{ backgroundColor: module.color + "20", color: module.color }}
        >
          <Zap className="h-4 w-4 mr-1" />
          {module.xpReward} XP
        </Badge>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-border pb-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-[1px]",
              activeTab === tab.id
                ? "border-[#00e5ff] text-[#00e5ff]"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "learn" && (
        <div className="space-y-6">
          {/* Video */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Play className="h-5 w-5" />
                Video Lesson
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative aspect-video rounded-lg overflow-hidden bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${module.videoId}`}
                  title={module.videoTitle}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </CardContent>
          </Card>

          {/* Key Concepts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Key Concepts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {module.content.map((point, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-lg bg-muted/50">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: module.color + "20", color: module.color }}
                  >
                    {i + 1}
                  </div>
                  <p className="text-sm leading-relaxed pt-1">{point}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Continue to Quiz CTA */}
          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={() => setActiveTab("quiz")}
              className="bg-gradient-to-r from-[#00e5ff] to-[#bf5af2] hover:opacity-90 text-[#0a0e1a] font-semibold"
            >
              Take the Quiz
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      )}

      {activeTab === "quiz" && (
        <div className="max-w-2xl mx-auto space-y-6">
          {quizCompleted ? (
            /* Quiz Results */
            <Card className="text-center">
              <CardContent className="p-8 space-y-6">
                <div
                  className="w-20 h-20 mx-auto rounded-full flex items-center justify-center"
                  style={{ backgroundColor: module.color + "20" }}
                >
                  <Trophy className="h-10 w-10" style={{ color: module.color }} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">Quiz Complete!</h2>
                  <p className="text-muted-foreground">
                    You scored {quizScore}% on this quiz
                  </p>
                </div>

                <div className="w-32 mx-auto">
                  <div
                    className="text-4xl font-bold"
                    style={{ color: quizScore >= 75 ? "#22c55e" : quizScore >= 50 ? "#f59e0b" : "#ef4444" }}
                  >
                    {quizScore}%
                  </div>
                </div>

                {xpEarned > 0 && (
                  <div className="flex items-center justify-center gap-2 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3">
                    <Sparkles className="h-5 w-5" />
                    <span className="font-semibold">+{xpEarned} XP earned!</span>
                  </div>
                )}

                <div className="flex gap-3 justify-center">
                  <Button variant="outline" onClick={handleRetakeQuiz}>
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Retake Quiz
                  </Button>
                  <Button onClick={() => setActiveTab("challenge")}>
                    Try the Challenge
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Quiz Questions */
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Question {currentQuestion + 1} of {module.quiz.length}
                </span>
                <Badge variant="outline">
                  {quizScore} correct so far
                </Badge>
              </div>

              <Progress
                value={((currentQuestion + 1) / module.quiz.length) * 100}
                className="h-2 [&>div]:bg-gradient-to-r [&>div]:from-[#00e5ff] [&>div]:to-[#bf5af2]"
              />

              <Card>
                <CardContent className="p-6 space-y-6">
                  <h3 className="text-lg font-semibold">
                    {module.quiz[currentQuestion].question}
                  </h3>

                  <div className="space-y-3">
                    {module.quiz[currentQuestion].options.map((option, index) => {
                      const isCorrect = index === module.quiz[currentQuestion].correctIndex;
                      const isSelected = selectedAnswer === index;

                      return (
                        <button
                          key={index}
                          onClick={() => handleAnswer(index)}
                          disabled={showResult}
                          className={cn(
                            "w-full text-left p-4 rounded-xl border-2 transition-all duration-200",
                            !showResult && "hover:border-[#00e5ff]/40 hover:bg-[#00e5ff]/5",
                            !showResult && "border-border",
                            showResult && isCorrect && "border-green-500 bg-green-50 dark:bg-green-950/20",
                            showResult && isSelected && !isCorrect && "border-red-500 bg-red-50 dark:bg-red-950/20",
                            showResult && !isSelected && !isCorrect && "border-border opacity-50"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 border-2",
                                !showResult && "border-border text-muted-foreground",
                                showResult && isCorrect && "border-green-500 text-green-600 bg-green-100",
                                showResult && isSelected && !isCorrect && "border-red-500 text-red-600 bg-red-100",
                                showResult && !isSelected && !isCorrect && "border-border text-muted-foreground"
                              )}
                            >
                              {showResult && isCorrect ? (
                                <CheckCircle2 className="h-5 w-5" />
                              ) : showResult && isSelected && !isCorrect ? (
                                <XCircle className="h-5 w-5" />
                              ) : (
                                String.fromCharCode(65 + index)
                              )}
                            </div>
                            <span className="text-sm font-medium">{option}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {showResult && (
                    <div
                      className={cn(
                        "p-4 rounded-lg border text-sm",
                        selectedAnswer === module.quiz[currentQuestion].correctIndex
                          ? "bg-green-50 dark:bg-green-950/20 border-green-200 text-green-800 dark:text-green-300"
                          : "bg-red-50 dark:bg-red-950/20 border-red-200 text-red-800 dark:text-red-300"
                      )}
                    >
                      <p className="font-medium mb-1">
                        {selectedAnswer === module.quiz[currentQuestion].correctIndex
                          ? "✅ Correct!"
                          : "❌ Incorrect"}
                      </p>
                      <p>{module.quiz[currentQuestion].explanation}</p>
                    </div>
                  )}

                  {showResult && (
                    <div className="flex justify-end">
                      <Button onClick={handleNext}>
                        {currentQuestion < module.quiz.length - 1 ? "Next Question" : "See Results"}
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}

      {activeTab === "challenge" && (
        <div className="max-w-2xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ListChecks className="h-5 w-5" />
                    {module.challenge.title}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {module.challenge.description}
                  </CardDescription>
                </div>
                {challengeSteps.length === module.challenge.steps.length && (
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                    ✅ Complete
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-muted-foreground">
                  {challengeSteps.length} of {module.challenge.steps.length} steps completed
                </span>
                <Progress
                  value={(challengeSteps.length / module.challenge.steps.length) * 100}
                  className="w-32 h-2 [&>div]:bg-green-500"
                />
              </div>

              {module.challenge.steps.map((step, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-start gap-3 p-4 rounded-lg border transition-all duration-200",
                    challengeSteps.includes(index)
                      ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-700"
                      : "bg-background hover:bg-muted/50"
                  )}
                >
                  <Checkbox
                    checked={challengeSteps.includes(index)}
                    onCheckedChange={() => handleChallengeToggle(index)}
                    className="mt-0.5"
                  />
                  <span
                    className={cn(
                      "text-sm",
                      challengeSteps.includes(index) && "line-through text-muted-foreground"
                    )}
                  >
                    {step}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex justify-center">
            <Link href="/learn">
              <Button variant="outline" size="lg">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to All Modules
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
