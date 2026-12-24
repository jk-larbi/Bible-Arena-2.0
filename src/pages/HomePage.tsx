import React, { useMemo, useState } from 'react';
import { GAMES_LIST, type GameInfo } from '../data/gamesList';
import { GameCard } from '../components/GameCard';
import { SupabaseConfigNotice } from '../components/SupabaseConfigNotice';
import { isSupabaseConfigured } from '../lib/supabase';
import { ArrowRight, BookOpen, Flame, Gamepad2, Play, Search, Target, Trophy, Users } from 'lucide-react';

interface HomePageProps {
  onSelectGame: (game: GameInfo) => void;
  onNavigateTab: (tab: string) => void;
}

type PlayerStats = { xp: number; gamesPlayed: number; level: number };
const statsFallback: PlayerStats = { xp: 0, gamesPlayed: 0, level: 1 };
function readStats(): PlayerStats {
  try {
    const stored = localStorage.getItem('biblearena_user_stats');
    if (!stored) return statsFallback;
    const data = JSON.parse(stored);
    const safeNumber = (value: unknown, fallback: number) =>
      typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
    return {
      xp: safeNumber(data?.xp, 0),
      gamesPlayed: safeNumber(data?.gamesPlayed, 0),
      level: Math.max(1, safeNumber(data?.level, 1)),
    };
  } catch {
    return statsFallback;
  }
}

export const HomePage: React.FC<HomePageProps> = ({ onSelectGame, onNavigateTab }) => {
  const [category, setCategory] = useState('All games');
  const [search, setSearch] = useState('');
  const [stats] = useState(readStats);
  const categories = useMemo(() => ['All games', ...Array.from(new Set(GAMES_LIST.map(game => game.category)))], []);
  const filteredGames = GAMES_LIST.filter(game =>
    (category === 'All games' || game.category === category) &&
    `${game.title} ${game.category} ${game.description}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const featured = GAMES_LIST.find(game => game.id === 'scripture-challenge') ?? GAMES_LIST[0];
  const milestoneXP = stats.xp % 500;
  const progress = (milestoneXP / 500) * 100;

  return (
    <div className="min-h-screen bg-[#F3EBDD] text-[#171B24]">
      <div className="mx-auto max-w-7xl space-y-7 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-12">
        {!isSupabaseConfigured && <SupabaseConfigNotice />}

        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#C05A2F]">Bible Arena · Play. Learn. Grow.</p>
            <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">Your next Bible adventure</h1>
            <p className="mt-2 text-sm text-[#171B24]/70 sm:text-base">Discover Scripture through games, challenges and friendly competition.</p>
          </div>
          <button type="button" onClick={() => onNavigateTab('profile')} className="flex min-h-12 items-center gap-3 rounded-2xl border border-[#171B24]/10 bg-white px-4 py-3 text-left shadow-sm transition hover:border-[#D66B3D]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3156C9]">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F3EBDD] text-[#C05A2F]"><Trophy size={19} /></span>
            <span><span className="block text-xs text-[#171B24]/60">Your journey</span><strong className="text-sm">Level {stats.level}</strong></span>
            <ArrowRight size={16} />
          </button>
        </header>

        <section aria-label="Featured games" className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl bg-[#171B24] p-6 text-white shadow-sm sm:min-h-[380px] sm:p-8">
            <img src="/assets/scripture-challenge-hero.jpg" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#171B24]/95 via-[#171B24]/75 to-[#171B24]/20" />
            <span className="w-fit rounded-full bg-[#F3EBDD] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#171B24]">★ Featured game</span>
            <div className="max-w-sm">
              <h2 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">Scripture<br />Challenge</h2>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/90">Test your Bible knowledge with engaging questions and helpful verse explanations.</p>
              <button type="button" disabled={!featured} onClick={() => featured && onSelectGame(featured)} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D66B3D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#C05A2F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50"><Play size={17} fill="currentColor" /> Play now <ArrowRight size={17} /></button>
            </div>
          </div>
          <div className="relative isolate flex min-h-[280px] flex-col justify-between overflow-hidden rounded-3xl bg-[#171B24] p-6 text-white shadow-sm sm:p-8 lg:min-h-[380px]">
            <img src="/assets/battle-of-the-prophets.png" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#171B24]/95 via-[#171B24]/65 to-[#171B24]/25" />
            <span className="w-fit rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#171B24]"><Users size={13} className="mr-1 inline" /> Multiplayer arena</span>
            <div className="max-w-sm">
              <h2 className="font-serif text-3xl font-bold sm:text-4xl">Play with others</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/90">Create a room, invite friends, and compete in Bible challenges.</p>
              <button type="button" onClick={() => onNavigateTab('multiplayer')} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D66B3D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#C05A2F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><Users size={17} /> Join a room <ArrowRight size={17} /></button>
            </div>
          </div>
        </section>

        <section aria-label="Your progress" className="grid gap-3 rounded-3xl border border-[#171B24]/10 bg-white p-5 shadow-sm sm:grid-cols-[1.3fr_1fr_1fr] sm:items-center sm:p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#C05A2F]">Your journey</p>
            <div className="mt-1 flex items-baseline justify-between gap-2"><h2 className="font-serif text-xl font-bold">Level {stats.level}</h2><span className="text-xs font-semibold text-[#171B24]/70">{milestoneXP} / 500 XP</span></div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#171B24]/10" role="progressbar" aria-label="Progress toward next XP milestone" aria-valuenow={milestoneXP} aria-valuemin={0} aria-valuemax={500}><div className="h-full rounded-full bg-[#D66B3D]" style={{ width: `${progress}%` }} /></div>
          </div>
          <div className="flex items-center gap-3 border-t border-[#171B24]/10 pt-3 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0"><Trophy size={27} className="text-[#C05A2F]" /><div><strong className="block text-xl">{stats.gamesPlayed.toLocaleString()}</strong><span className="text-xs text-[#171B24]/70">Games played</span></div></div>
          <button type="button" onClick={() => onNavigateTab('challenges')} className="flex min-h-12 items-center gap-3 rounded-xl border border-[#171B24]/10 px-3 text-left transition hover:bg-[#F3EBDD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3156C9]"><Target size={27} className="text-[#3156C9]" /><span className="flex-1"><strong className="block text-sm">Challenges</strong><span className="text-xs text-[#171B24]/70">Explore your next quest</span></span><ArrowRight size={17} /></button>
        </section>

        <section aria-labelledby="games-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div><p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C05A2F]"><Gamepad2 size={16} /> Game library</p><h2 id="games-heading" className="font-serif text-2xl font-bold sm:text-3xl">Explore Bible games</h2><p className="mt-1 text-sm text-[#171B24]/70">Choose a game and start learning.</p></div>
            <span className="rounded-full border border-[#171B24]/10 bg-white px-3 py-1.5 text-xs font-semibold">{filteredGames.length} of {GAMES_LIST.length} games</span>
          </div>
          <label className="mb-4 flex max-w-lg items-center gap-3 rounded-xl border border-[#171B24]/15 bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-[#3156C9]"><Search size={18} className="text-[#171B24]/60" /><span className="sr-only">Search games</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search games and topics..." className="w-full bg-transparent text-base text-[#171B24] placeholder:text-[#171B24]/50 outline-none" /></label>
          <div className="mb-5 flex gap-2 overflow-x-auto pb-2" aria-label="Filter games by category">{categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`min-h-11 shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3156C9] ${category === item ? 'border-[#D66B3D] bg-[#D66B3D] text-white' : 'border-[#171B24]/15 bg-white text-[#171B24] hover:bg-[#FAF6EE]'}`}>{item}</button>)}</div>
          {filteredGames.length ? (
            <div className="flex gap-4 overflow-x-auto pb-5" aria-live="polite">{filteredGames.map(game => <GameCard key={game.id} game={game} onPlay={onSelectGame} />)}</div>
          ) : (
            <div className="rounded-2xl border border-[#171B24]/10 bg-white p-8 text-center"><p className="font-semibold">No games match that search.</p><button type="button" onClick={() => { setSearch(''); setCategory('All games'); }} className="mt-3 font-bold text-[#C05A2F] underline">Clear filters</button></div>
          )}
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <button type="button" onClick={() => onNavigateTab('challenges')} className="flex min-h-36 items-center justify-between gap-4 rounded-3xl border border-[#171B24]/10 bg-white p-6 text-left shadow-sm transition hover:border-[#D66B3D]/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3156C9]"><div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C05A2F]"><Flame size={17} /> Daily adventures</p><h3 className="mt-2 font-serif text-xl font-bold">Explore challenges</h3><p className="mt-1 text-sm text-[#171B24]/70">Put what you've learned into practice.</p></div><ArrowRight className="shrink-0 text-[#C05A2F]" /></button>
          <button type="button" onClick={() => onNavigateTab('leaderboard')} className="flex min-h-36 items-center justify-between gap-4 rounded-3xl border border-[#171B24]/10 bg-white p-6 text-left shadow-sm transition hover:border-[#3156C9]/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3156C9]"><div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3156C9]"><BookOpen size={17} /> Community</p><h3 className="mt-2 font-serif text-xl font-bold">Leaderboard</h3><p className="mt-1 text-sm text-[#171B24]/70">See how players are progressing.</p></div><ArrowRight className="shrink-0 text-[#3156C9]" /></button>
        </section>
      </div>
    </div>
  );
};
