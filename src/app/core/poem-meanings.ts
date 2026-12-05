import { Poem } from '../models/models';

export interface WordMeaning {
  readonly word: string;
  readonly meaning: string;
}

/** A hand-curated explanation of the indicated opening verse(s), NOT the whole poem. */
export interface PoemMeaning {
  readonly anchor: string;
  readonly simple: string;
  readonly interpretation: string;
  readonly words: readonly WordMeaning[];
  readonly scope: string;
}

/**
 * Editorial seed content. Interpretations are clearly marked as readings,
 * not definitive meanings or quotations from commentators.
 * Entries must be manually reviewed against the actual poem before expansion.
 * No generative inference happens in the browser.
 */
const EXPLANATIONS: readonly PoemMeaning[] = [
  {
    anchor: 'بشنو از نی',
    simple: 'گوینده از ما می‌خواهد به صدای نی گوش کنیم؛ نی از دوری و جدایی سخن می‌گوید.',
    interpretation: 'در یکی از برداشت‌های عرفانی، نی نماد انسانی است که از اصل خویش دور افتاده و شوق پیوند دوباره دارد.',
    words: [
      { word: 'نی', meaning: 'ساز بادی؛ در تفسیر عرفانی می‌تواند نماد انسان جداافتاده باشد.' },
      { word: 'حکایت', meaning: 'داستان و بازگویی ماجرا.' },
    ],
    scope: 'توضیح بیت آغازین؛ نه شرح کامل مثنوی',
  },
  {
    anchor: 'بشنو این نی',
    simple: 'نی داستان دوری و جدایی را بازگو می‌کند و از آن گله دارد.',
    interpretation: 'در یک خوانش عرفانی، صدای نی به دلتنگی انسان برای بازگشت به سرچشمه وجودش تشبیه می‌شود.',
    words: [{ word: 'شکایت', meaning: 'گله و بیان رنج.' }],
    scope: 'توضیح بیت آغازین؛ نه شرح کامل مثنوی',
  },
  {
    anchor: 'ابر آمد و باز بر سر سبزه گریست',
    simple: 'ابر آمد و بر سبزه بارید؛ شاعر یادآوری می‌کند که زندگی و طراوت جهان گذراست.',
    interpretation: 'می‌توان این رباعی را یادآور ناپایداری عمر و ارزش لحظه اکنون دانست؛ این یک برداشت است، نه تنها معنای ممکن.',
    words: [{ word: 'گریست', meaning: 'در اینجا تصویری شاعرانه از باریدن باران.' }],
    scope: 'برداشت مقدماتی از تصویر آغاز رباعی',
  },
  {
    anchor: 'این کوزه چو من عاشق زاری بوده است',
    simple: 'شاعر کوزه را مانند انسانی می‌بیند که روزگاری عشق و احساس داشته است.',
    interpretation: 'تصویر کوزه یادآور دگرگونی ماده و گذشت زمان است؛ چیزهایی که امروز بی‌جان می‌بینیم، می‌توانند ما را به سرگذشت انسان فکر بیندازند.',
    words: [
      { word: 'زار', meaning: 'اندوهگین، نالان و رنج‌دیده.' },
      { word: 'چو', meaning: 'مانند، همچون.' },
    ],
    scope: 'برداشت مقدماتی از بیت آغازین',
  },
  {
    anchor: 'ای بس که نباشیم و جهان خواهد بود',
    simple: 'چه بسیار زمانی که ما دیگر نیستیم اما جهان همچنان به راه خود ادامه می‌دهد.',
    interpretation: 'این سخن می‌تواند یادآور کوتاهی عمر انسان در برابر گردش جهان باشد و ما را به توجه بیشتر به زندگی اکنون دعوت کند.',
    words: [{ word: 'ای بس', meaning: 'چه بسیار؛ برای تأکید بر فراوانی.' }],
    scope: 'توضیح مضمون آغازین؛ انتساب رباعی و تفسیر نیازمند بررسی منابع',
  },
];

function normalize(value: string): string {
  return value
    .normalize('NFKC')
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[\u064b-\u065f\u0670\u200c\u200e\u200f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Only show a note when the corresponding verse text exists in this exact poem. */
export function findPoemMeaning(poem: Poem | null | undefined): PoemMeaning | null {
  if (!poem?.verses?.length) return null;
  const verses = poem.verses.map((verse) => normalize(verse.text ?? ''));
  return EXPLANATIONS.find((entry) =>
    verses.some((verse) => verse.startsWith(normalize(entry.anchor))),
  ) ?? null;
}
