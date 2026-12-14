import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { VET_HANDBOOK } from '../data/vetHandbook';
import { VetArticle } from '../types/vetCard';

interface HandbookViewProps {
  onSelectArticle: (article: VetArticle) => void;
}

const CATEGORIES = [
  'Усі',
  'Породи та селекція',
  'Годівля та раціон',
  'Утримання й клітки',
  'Розмноження та окріл',
  'Ветеринарія й вакцинація',
  'Сезонний догляд',
] as const;

export const HandbookView: React.FC<HandbookViewProps> = ({
  onSelectArticle,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Усі');
  const [selectedLetter, setSelectedLetter] = useState<string>('Усі');

  const availableLetters = useMemo(() => {
    const letters = Array.from(new Set(VET_HANDBOOK.map((a) => a.letter)));
    return ['Усі', ...letters];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VET_HANDBOOK.filter((item) => {
      const matchesCat =
        selectedCategory === 'Усі' || item.category === selectedCategory;
      const matchesLetter =
        selectedLetter === 'Усі' || item.letter === selectedLetter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.thesis.toLowerCase().includes(q) ||
        item.rawArticle.toLowerCase().includes(q) ||
        item.letter.toLowerCase() === q;
      return matchesCat && matchesLetter && matchesQuery;
    });
  }, [query, selectedCategory, selectedLetter]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Довідник «Кролівництво від А до Я»
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Оберіть тему за алфавітом або розділом господарства — локальний форматер перетворить статтю на готову картку та допис.
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Пошук: вакцина, окріл, сіно…"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700"
          />
        </div>
      </div>

      {/* Alphabet Index Filter (А–Я) */}
      <div className="space-y-3">
        <div
          role="group"
          aria-label="Алфавітний покажчик А–Я"
          className="flex flex-wrap items-center gap-1"
        >
          {availableLetters.map((letter) => {
            const active = selectedLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                onClick={() => setSelectedLetter(letter)}
                className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* Category Filter Buttons */}
        <div
          role="group"
          aria-label="Фільтр категорій кролівництва"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700">
            За обраними параметрами статей не знайдено.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('Усі');
              setSelectedLetter('Усі');
            }}
            className="px-4 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
          >
            Скинути всі фільтри
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((article) => (
            <article
              key={article.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                {/* Zero-pill inline metadata */}
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-bold text-slate-900">
                    {article.letter}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-teal-800">
                    {article.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{article.stage}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      article.urgency === 'Критично важливо'
                        ? 'font-semibold text-red-700'
                        : 'text-slate-500'
                    }
                  >
                    {article.urgency}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 leading-snug">
                  {article.title}
                </h2>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {article.thesis}
                </p>

                <ul className="pt-2 space-y-1.5 border-t border-slate-100">
                  {article.bullets.map((b, i) => (
                    <li
                      key={i}
                      className="text-xs text-slate-600 flex items-start gap-2 leading-relaxed"
                    >
                      <span className="font-mono font-semibold text-teal-700 tabular-nums shrink-0">
                        0{i + 1}
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {article.bullets.length} пункти · {article.readMinutes} хв
                </span>
                <button
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-teal-700 rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
                >
                  <span>Створити картку</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
