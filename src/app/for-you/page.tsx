"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { getServerUser } from "@/lib/auth-server";
import { Zap, Sparkles, Brain, Target } from "lucide-react";

export default function ForYouPage() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ limit: 20, offset: 0 });
  const [hasMore, setHasMore] = useState(true);

  // Fetch user
  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => {
        setUser(data.user);
        if (!data.user) {
          setError("Please sign in to see personalized recommendations");
        }
      })
      .catch(() => setError("Failed to load user"));
  }, []);

  // Fetch recommendations
  const fetchRecommendations = async (reset = false) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (reset) {
        params.set("offset", "0");
      } else {
        params.set("offset", pagination.offset.toString());
      }
      params.set("limit", pagination.limit.toString());

      const response = await fetch(`/api/recommendations?${params.toString()}`);
      const data = await response.json();

      if (response.ok) {
        const newRecs = data.recommendations || [];
        setRecommendations(prev => reset ? newRecs : [...prev, ...newRecs]);
        setHasMore(newRecs.length === pagination.limit);
        if (!reset) {
          setPagination(prev => ({ ...prev, offset: prev.offset + newRecs.length }));
        }
      } else {
        setError(data.error || "Failed to load recommendations");
      }
    } catch (err) {
      setError("Failed to load recommendations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRecommendations(true);
    }
  }, [user]);

  const handleSave = async (opportunityId: string, status: string) => {
    try {
      await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId, status }),
      });
      setRecommendations(prev => prev.map(o =>
        o.id === opportunityId ? { ...o, savedStatus: status } : o
      ));
    } catch (error) {
      console.error("Failed to save:", error);
    }
  };

  const handleRemoveSaved = async (opportunityId: string) => {
    try {
      await fetch(`/api/saved?opportunityId=${opportunityId}`, { method: "DELETE" });
      setRecommendations(prev => prev.map(o =>
        o.id === opportunityId ? { ...o, savedStatus: null } : o
      ));
    } catch (error) {
      console.error("Failed to remove:", error);
    }
  };

  const handleLoadMore = () => {
    fetchRecommendations(false);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
        <Navbar user={null} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center px-4">
            <div className="w-20 h-20 mx-auto mb-6 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
              <Zap className="w-10 h-10 text-primary-600 dark:text-primary-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Personalized For You</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
              Sign in to get AI-powered recommendations based on your interests, skills, and academic profile.
              Never miss a deadline with smart reminders.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="/login">
                <Button size="lg" className="gap-2">
                  Sign In
                  <Sparkles className="w-5 h-5" />
                </Button>
              </a>
              <a href="/register">
                <Button variant="secondary" size="lg">Create Account</Button>
              </a>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar user={user} />
      <main className="flex-1">
        <div className="container-main py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <Brain className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">For You</h1>
                <p className="text-gray-600 dark:text-gray-400">Personalized recommendations based on your profile</p>
              </div>
            </div>

            {/* Why this feed explanation */}
            <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Target className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-primary-800 dark:text-primary-200">
                  <p className="font-medium mb-1">How this works</p>
                  <p>
                    Opportunities are ranked by: <strong>tag overlap</strong> with your interests, 
                    <strong>type preference</strong>, <strong>eligibility match</strong>, 
                    <strong>deadline urgency</strong>, and <strong>recency</strong>.
                    Each card shows a "Why recommended" explanation.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          {loading && recommendations.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                  <div className="flex gap-2">
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-20" />
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-24" />
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-28" />
                  </div>
                </div>
              ))}
            </div>
          ) : recommendations.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No recommendations yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                Complete your onboarding to get personalized recommendations based on your interests and profile.
              </p>
              <a href="/onboarding">
                <Button>Complete Onboarding</Button>
              </a>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map(opp => (
                  <OpportunityCard
                    key={opp.id}
                    opportunity={opp}
                    onSave={handleSave}
                    onRemoveSaved={handleRemoveSaved}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="text-center mt-10">
                  <Button variant="secondary" size="lg" onClick={handleLoadMore} disabled={loading}>
                    {loading ? <Spinner size="sm" /> : "Load More Recommendations"}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}