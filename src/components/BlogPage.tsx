import { useState } from 'react';
import { ArrowLeft, BookOpen, Calendar, Clock, User } from 'lucide-react';
import { AppRoute, Lang, StudioBlogPost } from '../types';

interface BlogPageProps {
  lang: Lang;
  posts: StudioBlogPost[];
  initialSlug?: string;
  onNavigate: (route: AppRoute) => void;
}

const DEFAULT_PUBLIC_POSTS: StudioBlogPost[] = [
  {
    id: 'blog-default-1',
    title: {
      bn: 'খাঁটি মিনিকেট ও নাজিরশাইল চাল চেনার সহজ উপায়',
      en: 'How to Identify Authentic Miniket & Nazirshail Rice',
    },
    slug: 'identify-authentic-miniket-nazirshail',
    category: 'Rice Guide',
    tags: ['Miniket', 'Nazirshail', 'Quality'],
    excerpt: {
      bn: 'অতিরিক্ত পলিশ করা চাল ও প্রাকৃতিক সুগন্ধি চালের পার্থক্য বুঝুন এবং পরিবারের জন্য নিরাপদ চাল বেছে নিন।',
      en: 'Learn how to distinguish naturally milled rice from over-polished grains and choose safe rice for your family.',
    },
    body: {
      bn: 'চাল কেনার সময় দানার স্বচ্ছতা, প্রাকৃতিক গন্ধ এবং রান্নার পর ভাতের ঝরঝরে ভাব লক্ষ্য করা জরুরি। চাল বাড়ি সরাসরি উত্তরবঙ্গের বিশ্বস্ত অটো রাইস মিল থেকে পরীক্ষা করে খাঁটি চাল সংগ্রহ করে।',
      en: 'When buying rice, check grain translucency, natural aroma, and non-sticky texture after cooking. Chal Bari sources directly from verified northern Bangladesh mills with strict quality checks.',
    },
    featuredImage: '',
    author: 'Chal Bari Editorial',
    status: 'published',
    readingTimeMin: 4,
    publishedAt: '2026-12-01T00:00:00.000Z',
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'blog-default-2',
    title: {
      bn: 'দিনাজপুরের সুগন্ধি চিনিগুঁড়া: পোলাও ও বিরিয়ানির সেরা পছন্দ',
      en: 'Dinajpur Chinigura Rice: The Secret to Aromatic Polao & Biryani',
    },
    slug: 'dinajpur-chinigura-aromatic-rice',
    category: 'Harvest Stories',
    tags: ['Chinigura', 'Dinajpur', 'Polao'],
    excerpt: {
      bn: 'সঠিক আর্দ্রতায় সংরক্ষিত নতুন ও পুরনো চিনিগুঁড়া চালের স্বাদ ও সুগন্ধের রহস্য জানুন।',
      en: 'Discover why properly aged Dinajpur Chinigura delivers unmatched aroma and fluffy grains for festive dishes.',
    },
    body: {
      bn: 'দিনাজপুরের ঐতিহ্যবাহী চিনিগুঁড়া চাল হালকা আঁচে রান্না করলে অপূর্ব সুগন্ধ ছড়ায়। রান্নার আগে ২০ মিনিট ভিজিয়ে রাখলে প্রতিটি দানা ঝরঝরে ও সমানভাবে সিদ্ধ হয়।',
      en: 'Traditional Dinajpur Chinigura releases its signature fragrance when soaked for 20 minutes before cooking on low heat, yielding separate, fluffy grains.',
    },
    featuredImage: '',
    author: 'Chal Bari Mill Team',
    status: 'published',
    readingTimeMin: 3,
    publishedAt: '2026-12-04T00:00:00.000Z',
    createdAt: '2026-12-04T00:00:00.000Z',
  },
];

export function BlogPage({ lang, posts, initialSlug, onNavigate }: BlogPageProps) {
  const publishedPosts = posts.filter((p) => p.status === 'published');
  const displayPosts = publishedPosts.length > 0 ? publishedPosts : DEFAULT_PUBLIC_POSTS;
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug ?? null);

  const activePost = selectedSlug
    ? displayPosts.find((p) => p.slug === selectedSlug) ?? null
    : null;

  return (
    <section className="py-12 sm:py-16 bg-[#F3FAF5] min-h-[70vh]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {activePost ? (
          <article className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#CCE5D4] p-6 sm:p-10 space-y-6">
            <button
              type="button"
              onClick={() => setSelectedSlug(null)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#257D4C] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {lang === 'bn' ? 'সকল ব্লগে ফিরে যান' : 'Back to all articles'}
            </button>

            <div className="space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E6F4EA] text-[#188038] text-xs font-semibold">
                {activePost.category}
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-[#12261B] leading-tight">
                {activePost.title[lang] || activePost.title.en}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A6355]">
                <span className="inline-flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> {activePost.author}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {activePost.readingTimeMin}{' '}
                  {lang === 'bn' ? 'মিনিট' : 'min read'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />{' '}
                  {(activePost.publishedAt || activePost.createdAt).slice(0, 10)}
                </span>
              </div>
            </div>

            {activePost.featuredImage && (
              <img
                src={activePost.featuredImage}
                alt={activePost.title[lang] || activePost.title.en}
                className="w-full h-64 sm:h-80 object-cover rounded-xl border border-[#CCE5D4]"
              />
            )}

            <p className="text-base leading-relaxed text-[#12261B] whitespace-pre-line">
              {activePost.body[lang] || activePost.body.en}
            </p>

            <div className="pt-6 border-t border-[#CCE5D4] flex justify-between items-center">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop' })}
                className="px-4 py-2 rounded-lg bg-[#257D4C] hover:bg-[#1D663D] text-white text-xs font-semibold cursor-pointer"
              >
                {lang === 'bn' ? 'আমাদের চাল দেখুন' : 'Explore Rice Catalog'}
              </button>
            </div>
          </article>
        ) : (
          <div className="space-y-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#257D4C] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                {lang === 'bn' ? 'চাল বাড়ি ব্লগ' : 'Chal Bari Blog'}
              </p>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#12261B]">
                {lang === 'bn'
                  ? 'খাঁটি চাল, মিলিং ও রন্ধন পরামর্শ'
                  : 'Rice Guides, Milling Stories & Kitchen Tips'}
              </h1>
              <p className="mt-2 text-sm text-[#4A6355]">
                {lang === 'bn'
                  ? 'উত্তরবঙ্গের ধান-চাল, সংরক্ষণ পদ্ধতি এবং সঠিক চাল নির্বাচনের নিয়মিত লেখা পড়ুন।'
                  : 'Read practical guides on Bangladeshi rice varieties, safe storage, and mill-direct sourcing.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => setSelectedSlug(post.slug)}
                  className="bg-white rounded-2xl border border-[#CCE5D4] p-6 flex flex-col justify-between gap-4 hover:border-[#257D4C] transition-colors cursor-pointer"
                >
                  <div className="space-y-3">
                    {post.featuredImage && (
                      <img
                        src={post.featuredImage}
                        alt={post.title[lang] || post.title.en}
                        className="w-full h-44 object-cover rounded-xl border border-[#CCE5D4]"
                      />
                    )}
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E6F4EA] text-[#188038] text-[11px] font-semibold">
                      {post.category}
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-[#12261B] leading-snug">
                      {post.title[lang] || post.title.en}
                    </h2>
                    <p className="text-sm text-[#4A6355] line-clamp-3">
                      {post.excerpt[lang] || post.excerpt.en}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E6F4EA] flex items-center justify-between text-xs text-[#4A6355]">
                    <span>{post.readingTimeMin} {lang === 'bn' ? 'মিনিট' : 'min read'}</span>
                    <span className="font-semibold text-[#257D4C]">
                      {lang === 'bn' ? 'পড়ুন →' : 'Read more →'}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
