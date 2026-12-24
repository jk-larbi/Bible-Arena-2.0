import React, { useMemo, useState } from 'react';
import { GAMES_LIST, type GameInfo } from '../data/gamesList';
import { GameCard } from '../components/GameCard';
import { SupabaseConfigNotice } from '../components/SupabaseConfigNotice';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  ArrowRight,
  BookOpen,
  Flame,
  Gamepad2,
  Play,
  Search,
  Target,
  Trophy,
  Users,
} from 'lucide-react';

interface HomePageProps {
  onSelectGame: (game: GameInfo) => void;
  onNavigateTab: (tab: string) => void;
  user?: {
    email?: string | null;
    user_metadata?: {
      full_name?: string;
      username?: string;
    };
  } | null;
}

type PlayerStats = { xp: number; gamesPlayed: number; level: number };
const EMPTY_STATS: PlayerStats = { xp: 0, gamesPlayed: 0, level: 1 };

function readStats(): PlayerStats {
  try {
    const stored = window.localStorage.getItem('biblearena_user_stats');
    if (!stored) return EMPTY_STATS;

    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return EMPTY_STATS;

    const data = parsed as Record<string, unknown>;
    const safeNumber = (value: unknown, fallback: number) =>
      typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
        ? value
        : fallback;

    return {
      xp: safeNumber(data.xp, 0),
      gamesPlayed: safeNumber(data.gamesPlayed, 0),
      level: Math.max(1, safeNumber(data.level, 1)),
    };
  } catch {
    // Storage can be disabled, corrupted, or unavailable in private browsing.
    return EMPTY_STATS;
  }
}

export const HomePage: React.FC<HomePageProps> = ({
  onSelectGame,
  onNavigateTab,
  user,
}) => {
  const [category, setCategory] = useState('All games');
  const [search, setSearch] = useState('');
  const [stats] = useState<PlayerStats>(readStats);

  const categories = useMemo(
    () => ['All games', ...Array.from(new Set(GAMES_LIST.map((game) => game.category)))],
    [],
  );

  const filteredGames = useMemo(() => {
    const query = search.trim().toLowerCase();
    return GAMES_LIST.filter(
      (game) =>
        (category === 'All games' || game.category === category) &&
        `${game.title} ${game.category} ${game.description} ${game.subtitle}`
          .toLowerCase()
          .includes(query),
    );
  }, [category, search]);

  const featured = GAMES_LIST.find((game) => game.id === 'scripture-challenge') ?? GAMES_LIST[0];
  const playerName =
    user?.user_metadata?.full_name?.trim() ||
    user?.user_metadata?.username?.trim() ||
    user?.email?.split('@')[0] ||
    'there';
  const milestoneXP = stats.xp % 500;
  const progress = (milestoneXP / 500) * 100;

  return (
    <div className="min-h-screen min-w-0 overflow-x-clip bg-[#F3EBDD] text-[#171B24]">
      <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-6 sm:space-y-10 sm:px-6 sm:pt-8 lg:px-8 lg:pb-12">
        {!isSupabaseConfigured && <SupabaseConfigNotice />}

        <header className="flex min-w-0 flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A94E2D]">
              Bible Arena <span className="px-1 text-[#171B24]/35">/</span> Play · Learn · Grow
            </p>
            <h1 className="font-serif text-[clamp(1.9rem,5vw,3rem)] font-semibold leading-[1.08] tracking-tight">
              Welcome back, {playerName}.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#171B24]/70 sm:text-base">
              Make today a little more meaningful. Explore Scripture, sharpen what you know, and
              enjoy the journey.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('profile')}
            aria-label={`Open player profile, level ${stats.level}`}
            className="group inline-flex min-h-12 shrink-0 items-center gap-3 rounded-2xl border border-[#171B24]/10 bg-[#FAF6EE] px-3.5 py-2.5 text-left shadow-[0_3px_12px_rgba(23,27,36,0.04)] transition-colors hover:border-[#D66B3D]/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3156C9] sm:px-4"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#171B24] text-[#F3EBDD]">
              <Trophy size={17} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[11px] text-[#171B24]/55">Player profile</span>
              <strong className="block text-sm">Level {stats.level}</strong>
            </span>
            <ArrowRight size={15} className="text-[#171B24]/45 transition-transform group-hover:translate-x-0.5" />
          </button>
        </header>

        <section aria-label="Featured games" className="grid min-w-0 gap-4 lg:grid-cols-[1.35fr_1fr]">
          <article className="group relative isolate flex min-h-[330px] min-w-0 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-[#171B24] p-5 text-white shadow-[0_12px_34px_rgba(23,27,36,0.12)] sm:min-h-[390px] sm:p-8">
            <img
              src={`${import.meta.env.BASE_URL}assets/scripture-challenge-hero.jpg`}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.025]"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#171B24]/95 via-[#171B24]/75 to-[#171B24]/30" />
            <span className="w-fit rounded-full border border-white/20 bg-[#F3EBDD] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#171B24]">
              Featured game
            </span>
            <div className="max-w-md">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#F3EBDD]/75">
                Know the Word
              </p>
              <h2 className="font-serif text-4xl font-semibold leading-[1.02] sm:text-5xl">
                Scripture<br />Challenge
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-6 text-white/85">
                Test your Bible knowledge with engaging questions and helpful verse explanations.
              </p>
              <button
                type="button"
                disabled={!featured}
                onClick={() => featured && onSelectGame(featured)}
                className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D66B3D] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#BD572F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play size={16} fill="currentColor" aria-hidden="true" />
                Play now
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>

          <article className="group relative isolate flex min-h-[270px] min-w-0 flex-col justify-between overflow-hidden rounded-[1.75rem] bg-[#171B24] p-5 text-white shadow-[0_12px_34px_rgba(23,27,36,0.10)] sm:min-h-[330px] sm:p-7 lg:min-h-[390px]">
            <img
              src={`${import.meta.env.BASE_URL}assets/battle-of-the-prophets.png`}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.025]"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#171B24]/95 via-[#171B24]/65 to-[#171B24]/25" />
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#171B24]">
              <Users size={13} aria-hidden="true" /> Multiplayer arena
            </span>
            <div className="max-w-sm">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
                Better together
              </p>
              <h2 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                Bring your people.
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/85">
                Create a room, invite friends, and compete in Scripture-based challenges.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('multiplayer')}
                className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#171B24] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Users size={16} aria-hidden="true" />
                Join a room
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>
        </section>

        <section
          aria-label="Your progress"
          className="grid min-w-0 gap-5 rounded-[1.6rem] border border-[#171B24]/10 bg-[#FAF6EE] p-5 shadow-[0_5px_20px_rgba(23,27,36,0.04)] sm:grid-cols-[1.35fr_0.8fr_0.9fr] sm:items-center sm:p-6"
        >
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A94E2D]">
                Your progress
              </p>
              <span className="text-xs font-semibold tabular-nums text-[#171B24]/65">
                {milestoneXP.toLocaleString()} / 500 XP
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <h2 className="font-serif text-2xl font-semibold">Level {stats.level}</h2>
              <span className="text-xs text-[#171B24]/55">Next milestone</span>
            </div>
            <div
              className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#171B24]/10"
              role="progressbar"
              aria-label="Progress toward next 500 XP milestone"
              aria-valuenow={milestoneXP}
              aria-valuemin={0}
              aria-valuemax={500}
            >
              <div
                className="h-full rounded-full bg-[#D66B3D] transition-[width] duration-500 motion-reduce:transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#171B24]/55">
              {stats.xp.toLocaleString()} total XP earned
            </p>
          </div>

          <div className="flex items-center gap-3 border-t border-[#171B24]/10 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#F3EBDD] text-[#A94E2D]">
              <Gamepad2 size={22} aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-2xl font-semibold tabular-nums">
                {stats.gamesPlayed.toLocaleString()}
              </strong>
              <span className="text-xs text-[#171B24]/60">Games played</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('challenges')}
            className="group flex min-h-14 items-center gap-3 rounded-xl border border-[#171B24]/10 px-3.5 py-3 text-left transition-colors hover:border-[#D66B3D]/40 hover:bg-[#F3EBDD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3156C9]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#3156C9]/10 text-[#3156C9]">
              <Target size={21} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block text-sm">Challenges</strong>
              <span className="block text-xs text-[#171B24]/60">Continue your journey</span>
            </span>
            <ArrowRight size={16} className="shrink-0 text-[#171B24]/45 transition-transform group-hover:translate-x-0.5" />
          </button>
        </section>

        <section aria-labelledby="games-heading" className="min-w-0">
          <div className="mb-4 flex min-w-0 flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#A94E2D]">
                <Gamepad2 size={15} aria-hidden="true" /> The collection
              </p>
              <h2 id="games-heading" className="font-serif text-2xl font-semibold sm:text-3xl">
                Find your next game
              </h2>
              <p className="mt-1 text-sm text-[#171B24]/65">
                Explore all {GAMES_LIST.length} ways to engage with Scripture.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-[#171B24]/10 bg-[#FAF6EE] px-3 py-1.5 text-xs font-semibold tabular-nums">
              {filteredGames.length} of {GAMES_LIST.length}
            </span>
          </div>

          <label className="mb-4 flex min-h-12 w-full max-w-xl items-center gap-3 rounded-xl border border-[#171B24]/15 bg-[#FAF6EE] px-4 transition-colors focus-within:border-[#3156C9] focus-within:ring-2 focus-within:ring-[#3156C9]/20">
            <Search size={18} className="shrink-0 text-[#171B24]/55" aria-hidden="true" />
            <span className="sr-only">Search Bible games</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search games, categories or topics..."
              className="w-full min-w-0 bg-transparent py-2 text-base text-[#171B24] outline-none placeholder:text-[#171B24]/45"
            />
          </label>

          <div
            className="smooth-horizontal-scroll mb-5 flex gap-2 pb-2"
            aria-label="Filter games by category"
          >
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`min-h-11 shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3156C9] ${
                  category === item
                    ? 'border-[#171B24] bg-[#171B24] text-[#FAF6EE]'
                    : 'border-[#171B24]/15 bg-[#FAF6EE] text-[#171B24] hover:border-[#D66B3D]/50'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {filteredGames.length > 0 ? (
            <div
              className="smooth-horizontal-scroll flex gap-4 pb-5"
              aria-live="polite"
              aria-label="Available Bible games"
            >
              {filteredGames.map((game) => (
                <GameCard key={game.id} game={game} onPlay={onSelectGame} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#171B24]/10 bg-[#FAF6EE] p-8 text-center">
              <p className="font-semibold">No games match that search.</p>
              <p className="mt-1 text-sm text-[#171B24]/60">Try another title or category.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('All games');
                }}
                className="mt-3 min-h-11 rounded-lg px-3 font-bold text-[#A94E2D] underline underline-offset-4"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section aria-labelledby="adventures-heading" className="grid min-w-0 gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onNavigateTab('challenges')}
            className="group flex min-h-36 min-w-0 items-center justify-between gap-4 rounded-[1.5rem] border border-[#171B24]/10 bg-[#FAF6EE] p-5 text-left transition-colors hover:border-[#D66B3D]/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3156C9] sm:p-6"
          >
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[#A94E2D]">
                <Flame size={16} aria-hidden="true" /> Daily adventures
              </span>
              <span id="adventures-heading" className="mt-2 block font-serif text-xl font-semibold">
                Explore challenges
              </span>
              <span className="mt-1 block text-sm leading-5 text-[#171B24]/65">
                Find activities and keep building your knowledge.
              </span>
            </span>
            <ArrowRight size={19} className="shrink-0 text-[#A94E2D] transition-transform group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('leaderboard')}
            className="group flex min-h-36 min-w-0 items-center justify-between gap-4 rounded-[1.5rem] border border-[#171B24]/10 bg-[#FAF6EE] p-5 text-left transition-colors hover:border-[#3156C9]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3156C9] sm:p-6"
          >
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[#3156C9]">
                <BookOpen size={16} aria-hidden="true" /> Community
              </span>
              <span className="mt-2 block font-serif text-xl font-semibold">
                Leaderboard
              </span>
              <span className="mt-1 block text-sm leading-5 text-[#171B24]/65">
                See the community rankings and player progress.
              </span>
            </span>
            <ArrowRight size={19} className="shrink-0 text-[#3156C9] transition-transform group-hover:translate-x-1" />
          </button>
        </section>
      </div>
    </div>
  );
};
