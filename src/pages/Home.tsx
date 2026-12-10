import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SeoHelmet } from '@/components/layout/SeoHelmet';
import { useProducts } from '@/hooks/useProducts';
import { useBlogs } from '@/hooks/useBlogs';
import { FeaturedShowcaseCarousel } from '@/components/product/FeaturedShowcaseCarousel';
import { ProductGridSkeleton } from '@/components/product/ProductCardSkeleton';
import { ProductQuickView } from '@/components/product/ProductQuickView';
import { BlogCard } from '@/components/blog/BlogCard';
import { InstagramFeed } from '@/components/social/InstagramFeed';
import { CategorySection } from '@/components/CategorySection';
import { StorageImage } from '@/components/ui/storage-image';
import { galleryImages } from '@/data/galleryImages';
import { Product } from '@/types';
import { ArrowRight, BookOpen, Gift, Heart, Leaf, Sparkles, Star } from 'lucide-react';

export default function Home() {
  const { data, isLoading } = useProducts(undefined, undefined, { listing: true });
  const products = data?.pages.flatMap((page) => page.products);
  const { data: latestBlogs, isLoading: blogsLoading } = useBlogs({ limit: 3 });
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  return (
    <div className="overflow-x-hidden">
      <SeoHelmet
        title="Luxury Handmade Soy Candles"
        description="Discover Sereniquee's collection of handcrafted, aromatic soy candles. Transform your home into a sanctuary of warmth and relaxation with our eco-friendly candles."
        keywords="handmade candles, luxury candles, soy wax candles, scented candles, aromatic candles, eco-friendly candles, home decor, aromatherapy"
        url="/"
      />
      
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-50/30 via-background to-stone-100/20 dark:from-amber-950/10 dark:via-background dark:to-stone-950/20">
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
          {/* Subtle animated glow effect */}
          <div className="absolute top-1/4 right-1/4 w-64 h-64 sm:w-96 sm:h-96 bg-amber-200/20 dark:bg-amber-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 left-1/3 w-56 h-56 sm:w-80 sm:h-80 bg-orange-200/20 dark:bg-orange-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="absolute inset-y-0 right-0 w-full md:w-[55%]" aria-hidden="true">
          <picture className="contents">
            <source srcSet="/landing-candles.webp" type="image/webp" />
            <img
              src="/landing-candles.jpg"
              alt=""
              width={768}
              height={1280}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-center opacity-20 md:opacity-100"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/25 md:from-background md:via-background/35 md:to-transparent" />
        </div>
        
        <div className="container-luxury relative z-10 grid items-center gap-8 py-12 sm:py-16 md:min-h-[90vh] md:grid-cols-[1.05fr_0.95fr] md:py-20">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4 sm:mb-6 animate-fade-in">
              <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-amber-600 dark:text-amber-400" />
              <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-muted-foreground">
                Artisan Luxury Candles
              </p>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-medium leading-[1.05] mb-6 sm:mb-8 animate-slide-up bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text">
              Illuminate Your
              <span className="italic block mt-1 sm:mt-2 text-amber-700 dark:text-amber-500"> Serenity</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mb-8 sm:mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '100ms' }}>
              Hand-poured luxury candles crafted with the finest natural ingredients.
              Transform your space into a sanctuary of calm and elegance.
            </p>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12 max-w-xl animate-slide-up" style={{ animationDelay: '150ms' }}>
              <div className="text-center">
                <div className="font-serif text-xl sm:text-2xl md:text-3xl font-medium mb-1">100%</div>
                <div className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">Natural Soy</div>
              </div>
              <div className="text-center border-x border-border/50">
                <div className="font-serif text-xl sm:text-2xl md:text-3xl font-medium mb-1">10h+</div>
                <div className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">Burn Time</div>
              </div>
              <div className="text-center">
                <div className="font-serif text-xl sm:text-2xl md:text-3xl font-medium mb-1">Hand</div>
                <div className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">Poured</div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Link to="/shop" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto bg-primary text-primary-foreground px-8 sm:px-10 py-6 sm:py-7 text-sm sm:text-base hover:bg-primary/90 hover:shadow-lg active:scale-[0.98] transition-all group">
                  Shop Collection
                  <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/about" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto px-8 sm:px-10 py-6 sm:py-7 text-sm sm:text-base border-foreground/20 hover:border-foreground hover:bg-foreground hover:text-background transition-all">
                  Our Story
                </Button>
              </Link>
            </div>
          </div>
          <div className="hidden md:block" aria-hidden="true" />
        </div>
      </section>

      {/* Featured Products */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f8f3eb] via-[#f6efe5]/80 to-background py-14 sm:py-20 md:py-24 dark:from-secondary/25 dark:via-background dark:to-background">
        <div className="container-luxury relative">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.26em] text-[#8a7560] dark:text-muted-foreground">
              Our Collection
            </p>
            <h2 className="mb-3 font-serif text-3xl font-medium tracking-tight text-[#2c221e] sm:text-4xl md:text-5xl dark:text-foreground">
              Featured Products
            </h2>
            <p className="px-4 text-sm text-[#6f6256] sm:text-base dark:text-muted-foreground">
              Explore our most popular handcrafted candles loved by customers.
            </p>
          </div>

          {isLoading ? (
            <ProductGridSkeleton count={4} />
          ) : products && products.length > 0 ? (
            <>
              <FeaturedShowcaseCarousel
                products={products.slice(0, 12)}
                onQuickView={setQuickViewProduct}
              />
              <div className="mt-10 text-center sm:mt-12">
                <Link to="/shop">
                  <Button variant="outline" className="group rounded-full border-[#d6c2a8] bg-[#fdfaf5] px-7 py-5 text-sm text-[#3d3026] transition-all hover:border-[#bfa07a] hover:bg-[#bfa07a] hover:text-white sm:px-9 sm:py-6 sm:text-base dark:border-border dark:bg-card dark:text-foreground">
                    View Full Collection
                    <ArrowRight className="ml-2 h-3.5 w-3.5 transition-transform group-hover:translate-x-1 sm:h-4 sm:w-4" />
                  </Button>
                </Link>
              </div>
            </>
          ) : (
          <div className="text-center py-12 sm:py-16 bg-secondary/30 rounded-lg mx-4">
            <Sparkles className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground/50 mx-auto mb-3 sm:mb-4" />
            <p className="text-sm sm:text-base text-muted-foreground mb-3 sm:mb-4 px-4">No products yet. Add some in the admin dashboard.</p>
            <Link to="/admin">
              <Button className="text-sm sm:text-base">Go to Admin Dashboard</Button>
            </Link>
          </div>
        )}
        </div>
      </section>

      {/* Bespoke Gift Box Hamper Customizer Showcase */}
      <section className="relative overflow-hidden py-14 sm:py-20 bg-gradient-to-b from-[#2c221e] via-[#241a17] to-[#1c1411] text-[#fbf8f3] border-y border-amber-900/40">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="container-luxury relative z-10 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs uppercase tracking-widest mb-4">
              <Gift className="h-3.5 w-3.5" />
              <span>Gifting Experience</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight mb-4 leading-tight">
              Build Your Own <span className="italic text-amber-300">Luxury Gift Box</span>
            </h2>
            <p className="text-white/80 text-sm sm:text-base leading-relaxed mb-6 max-w-lg">
              Curate the ultimate sensory present for Diwali, weddings, birthdays, or festive celebrations.
              Choose your magnetic gold-embossed box, hand-pick 2 to 4 artisan candle fragrances, add solid brass care instruments, and pen a handwritten calligraphy card.
            </p>
            <div className="flex flex-wrap items-center gap-3 mb-8 text-xs text-white/70">
              <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                ✨ Choice of 2, 3, or 4 Candles
              </span>
              <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                🎁 Solid Brass Care Tools
              </span>
              <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
                💌 Calligraphy Gift Note
              </span>
            </div>
            <Link to="/gift-box">
              <Button size="lg" className="bg-amber-400 text-stone-950 hover:bg-amber-300 font-medium px-8 py-6 text-sm sm:text-base shadow-lg shadow-amber-950/20 group">
                Curate Your Gift Box
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
          <div className="relative">
            <div className="relative mx-auto max-w-md rounded-2xl p-6 bg-gradient-to-br from-white/10 to-white/5 border border-white/15 backdrop-blur-md shadow-2xl">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-stone-900/40 relative mb-4 border border-white/10">
                <img
                  src="/landing-candles.jpg"
                  alt="Luxury Gift Hamper Box"
                  className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent flex items-end p-4">
                  <div className="text-left">
                    <p className="text-xs uppercase tracking-widest text-amber-300 font-semibold">The Atelier Trio</p>
                    <p className="text-white text-sm font-serif">Ivory Gold Magnetic Box • 3 Candles • Brass Snuffer</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-white/80 border-t border-white/10 pt-3">
                <span>Courier shipping quoted after order</span>
                <span className="text-amber-300 font-semibold">From ₹1,899</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Orders Teaser */}
      <section className="bg-primary/5 py-12 sm:py-16 md:py-20 lg:mx-0">
        <div className="container-luxury text-center max-w-4xl mx-auto px-6">
          <div className="inline-flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Personalized for You
            </p>
          </div>
          <h2 className="text-3xl md:text-5xl font-serif mb-6 leading-tight">
            Looking for Something Special?
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Whether you need bulk orders for an event, personalized wedding favors, or a custom scent blended just for you, our bespoke service can bring your unique vision to life.
          </p>
          <Link to="/custom-orders">
            <Button size="lg" className="bg-primary text-white hover:bg-primary/90 px-8 py-6 text-sm sm:text-base transition-all group">
              Request a Custom Order
              <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Dynamic Category Section from Database */}
      <CategorySection />

      {/* Signature Scents Preview */}
      <section className="bg-gradient-to-b from-secondary/50 to-transparent py-12 sm:py-16 md:py-24">
        <div className="container-luxury">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-muted-foreground mb-3 sm:mb-4">
              Signature Collection
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-5xl mb-3 sm:mb-4 px-4">Crafted Aromas</h2>
            <p className="text-sm sm:text-base text-muted-foreground px-4">
              Each scent tells a story, carefully composed to evoke emotion and create atmosphere.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="group relative overflow-hidden rounded-lg bg-background border border-border/50 p-6 sm:p-8 hover:border-amber-500/50 hover:shadow-xl transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-amber-100 dark:bg-amber-950/20 rounded-full blur-3xl -z-10 group-hover:scale-150 transition-transform duration-500" />
              <div className="mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center mb-3 sm:mb-4">
                  <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="font-serif text-xl sm:text-2xl mb-2">Warm & Cozy</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                  Vanilla, Amber, Sandalwood
                </p>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Envelop yourself in comfort with rich, creamy notes that create an intimate, welcoming atmosphere perfect for quiet evenings.
              </p>
            </div>

            <div className="group relative overflow-hidden rounded-lg bg-background border border-border/50 p-6 sm:p-8 hover:border-amber-500/50 hover:shadow-xl transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-amber-100/60 dark:bg-amber-950/20 rounded-full blur-3xl -z-10 group-hover:scale-150 transition-transform duration-500" />
              <div className="mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center mb-3 sm:mb-4">
                  <Leaf className="h-6 w-6 sm:h-8 sm:w-8 text-amber-700 dark:text-amber-400" />
                </div>
                <h3 className="font-serif text-xl sm:text-2xl mb-2">Fresh & Clean</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                  Eucalyptus, Mint, Sage
                </p>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Revitalize your space with crisp, invigorating scents that bring the freshness of nature indoors.
              </p>
            </div>

            <div className="group relative overflow-hidden rounded-lg bg-background border border-border/50 p-6 sm:p-8 hover:border-amber-500/50 hover:shadow-xl transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-purple-100 dark:bg-purple-950/20 rounded-full blur-3xl -z-10 group-hover:scale-150 transition-transform duration-500" />
              <div className="mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-purple-50 dark:bg-purple-950/30 flex items-center justify-center mb-3 sm:mb-4">
                  <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="font-serif text-xl sm:text-2xl mb-2">Floral & Light</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                  Lavender, Rose, Jasmine
                </p>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Experience delicate, romantic fragrances that uplift the spirit and create an airy, elegant ambiance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Story Teaser */}
      <section className="py-12 sm:py-16 md:py-24">
        <div className="container-luxury">
          <div className="grid md:grid-cols-2 gap-8 sm:gap-12 md:gap-16 items-center">
            <div className="order-2 md:order-1">
              <div className="flex items-center gap-2 mb-4 sm:mb-6">
                <Star className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 dark:text-amber-400" />
                <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-muted-foreground">
                  Our Craft
                </p>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-5xl mb-4 sm:mb-6 leading-tight">
                Made with Intention & Love
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4 sm:mb-6">
                Each Sereniquee candle is hand-poured in small batches using premium
                soy wax and carefully curated fragrance oils. We believe in slow
                craftsmanship and sustainable practices that honor both our customers
                and the environment.
              </p>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6 sm:mb-8">
                From selecting the finest ingredients to the final packaging, every step
                is infused with care and attention to detail. Our candles aren't just
                products—they're an experience, a moment of peace in your busy day.
              </p>
              <Link to="/about">
                <Button variant="outline" className="w-full sm:w-auto px-6 sm:px-8 py-5 sm:py-6 text-sm sm:text-base border-foreground/20 hover:border-foreground hover:bg-foreground hover:text-background transition-all group">
                  Discover Our Story
                  <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
            <div className="order-1 md:order-2 relative">
              <div className="aspect-[3/4] rounded-lg overflow-hidden relative group shadow-xl">
                {/* Main Image */}
                <picture className="contents">
                  <source srcSet="/landing-candles.webp" type="image/webp" />
                  <img 
                    src="/landing-candles.jpg" 
                    alt="Hand-poured luxury candles by Sereniquee"
                    width={800}
                    height={1067}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </picture>
                {/* Subtle gradient overlay for depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-60" />
                {/* Decorative corner accent */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-500/20 to-transparent" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-amber-500/20 to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials / Social Proof */}
      <section className="bg-secondary/50 py-12 sm:py-16 md:py-24 overflow-hidden">
        <div className="container-luxury">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-muted-foreground mb-3 sm:mb-4">
              Customer Love
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-5xl mb-3 sm:mb-4 px-4">What Our Customers Say</h2>
          </div>

          <div className="relative">
            {/* Gradient overlays for smooth fade effect */}
            <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-secondary/50 to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-secondary/50 to-transparent z-10 pointer-events-none" />
            
            {/* Scrolling container */}
            <div className="flex gap-4 sm:gap-8 animate-scroll">
              {/* First set of testimonials */}
              <div className="flex gap-4 sm:gap-8 shrink-0">
                <div className="bg-background rounded-lg p-6 sm:p-8 border border-border/50 hover:border-amber-500/30 transition-colors w-[280px] sm:w-[350px] shrink-0">
                  <div className="flex gap-1 mb-3 sm:mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 sm:h-4 sm:w-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4 sm:mb-6">
                    "Absolutely divine! The lavender candle has transformed my evening routine. 
                    The scent is so calming and natural, nothing artificial about it."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-medium text-sm">
                      P
                    </div>
                    <div>
                      <div className="font-medium text-xs sm:text-sm">Priya S.</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">Mumbai</div>
                    </div>
                  </div>
                </div>

                <div className="bg-background rounded-lg p-6 sm:p-8 border border-border/50 hover:border-amber-500/30 transition-colors w-[280px] sm:w-[350px] shrink-0">
                  <div className="flex gap-1 mb-3 sm:mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 sm:h-4 sm:w-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4 sm:mb-6">
                    "Best candles I've ever purchased! They burn evenly, last long, and the 
                    packaging is beautiful. Perfect for gifting too."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white font-medium text-sm">
                      A
                    </div>
                    <div>
                      <div className="font-medium text-xs sm:text-sm">Ananya R.</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">Bangalore</div>
                    </div>
                  </div>
                </div>

                <div className="bg-background rounded-lg p-6 sm:p-8 border border-border/50 hover:border-amber-500/30 transition-colors w-[280px] sm:w-[350px] shrink-0">
                  <div className="flex gap-1 mb-3 sm:mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 sm:h-4 sm:w-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4 sm:mb-6">
                    "The attention to detail is remarkable. You can tell each candle is made 
                    with care. The scents are sophisticated and not overwhelming."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-medium text-sm">
                      R
                    </div>
                    <div>
                      <div className="font-medium text-xs sm:text-sm">Rahul M.</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">Delhi</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Duplicate set for seamless loop */}
              <div className="flex gap-4 sm:gap-8 shrink-0" aria-hidden="true">
                <div className="bg-background rounded-lg p-6 sm:p-8 border border-border/50 hover:border-amber-500/30 transition-colors w-[280px] sm:w-[350px] shrink-0">
                  <div className="flex gap-1 mb-3 sm:mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 sm:h-4 sm:w-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4 sm:mb-6">
                    "Absolutely divine! The lavender candle has transformed my evening routine. 
                    The scent is so calming and natural, nothing artificial about it."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-medium text-sm">
                      P
                    </div>
                    <div>
                      <div className="font-medium text-xs sm:text-sm">Priya S.</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">Mumbai</div>
                    </div>
                  </div>
                </div>

                <div className="bg-background rounded-lg p-6 sm:p-8 border border-border/50 hover:border-amber-500/30 transition-colors w-[280px] sm:w-[350px] shrink-0">
                  <div className="flex gap-1 mb-3 sm:mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 sm:h-4 sm:w-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4 sm:mb-6">
                    "Best candles I've ever purchased! They burn evenly, last long, and the 
                    packaging is beautiful. Perfect for gifting too."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white font-medium text-sm">
                      A
                    </div>
                    <div>
                      <div className="font-medium text-xs sm:text-sm">Ananya R.</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">Bangalore</div>
                    </div>
                  </div>
                </div>

                <div className="bg-background rounded-lg p-6 sm:p-8 border border-border/50 hover:border-amber-500/30 transition-colors w-[280px] sm:w-[350px] shrink-0">
                  <div className="flex gap-1 mb-3 sm:mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 sm:h-4 sm:w-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mb-4 sm:mb-6">
                    "The attention to detail is remarkable. You can tell each candle is made 
                    with care. The scents are sophisticated and not overwhelming."
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-medium text-sm">
                      R
                    </div>
                    <div>
                      <div className="font-medium text-xs sm:text-sm">Rahul M.</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">Delhi</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Blog Highlights */}
      <section className="py-12 sm:py-16 md:py-24 bg-gradient-to-b from-background via-amber-50/40 to-background dark:from-background dark:via-amber-950/10 dark:to-background">
        <div className="container-luxury space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/40 bg-background/80 backdrop-blur">
              <BookOpen className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">From the Blog</span>
            </div>
            <div className="space-y-3 px-4">
              <h2 className="font-serif text-2xl sm:text-3xl md:text-5xl">Notes From Our Studio</h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Candle care rituals, scent stories, and memory-filled essays crafted by Mom. Catch up on the latest posts from the Sereniquee blog.
              </p>
            </div>
          </div>

          {blogsLoading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="rounded-3xl border border-border/40 bg-card/50 p-4 sm:p-6">
                  <div className="h-48 rounded-2xl bg-muted animate-pulse mb-4" />
                  <div className="h-4 w-1/3 bg-muted animate-pulse mb-3" />
                  <div className="h-6 w-3/4 bg-muted animate-pulse mb-2" />
                  <div className="h-6 w-1/2 bg-muted animate-pulse" />
                </div>
              ))}
            </div>
          ) : latestBlogs && latestBlogs.length > 0 ? (
            <>
              <div className="grid gap-6 md:grid-cols-3">
                {latestBlogs.map((blog, index) => (
                  <BlogCard
                    key={blog.id}
                    blog={blog}
                    variant={index === 0 ? 'featured' : 'default'}
                  />
                ))}
              </div>
              <div className="text-center">
                <Link to="/blogs">
                  <Button variant="outline" className="px-8 py-6 text-sm sm:text-base border-foreground/20 hover:border-foreground hover:bg-foreground hover:text-background transition-all">
                    View All Blogs
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <div className="rounded-3xl border border-dashed border-border/50 p-10 text-center text-muted-foreground">
              No blog stories yet. Publish your first post from the admin dashboard to see it appear here.
            </div>
          )}
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="py-12 sm:py-16 md:py-24 bg-secondary/30">
        <div className="container-luxury">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 dark:text-amber-400" />
              <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-muted-foreground">
                Visual Stories
              </p>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-5xl mb-3 sm:mb-4 px-4">Behind the Scenes</h2>
            <p className="text-sm sm:text-base text-muted-foreground px-4">
              Peek into our studio, see our craftsmanship, and discover the artistry behind each candle.
            </p>
          </div>

          <div className="gallery-marquee scrollbar-hide overflow-x-auto" aria-label="Gallery images">
            <div className="gallery-marquee-track">
              {[0, 1].map((groupIndex) => (
                <div
                  key={groupIndex}
                  className="gallery-marquee-group"
                  aria-hidden={groupIndex === 1}
                >
                  {galleryImages.map((image) => (
                    <div
                      key={`${groupIndex}-${image.id}`}
                      className="gallery-marquee-item group relative aspect-square rounded-xl overflow-hidden bg-secondary border border-border/50 hover:border-amber-500/50 transition-all duration-300"
                    >
                      <StorageImage
                        src={image.url}
                        alt={image.caption}
                        width={400}
                        height={400}
                        defaultWidth={480}
                        sizes="280px"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="text-center">
            <Link to="/gallery">
              <Button variant="outline" className="px-8 py-6 text-sm sm:text-base border-foreground/20 hover:border-foreground hover:bg-foreground hover:text-background transition-all group">
                View Full Gallery
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Instagram Feed */}
      <InstagramFeed />

      {/* Final CTA */}
      <section className="py-12 sm:py-16 md:py-24">
        <div className="container-luxury px-4">
          <div className="max-w-4xl mx-auto text-center bg-gradient-to-br from-amber-50 to-stone-50 dark:from-amber-950/20 dark:to-stone-950/20 rounded-2xl p-8 sm:p-12 md:p-16 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 bg-amber-200/30 dark:bg-amber-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 sm:w-64 sm:h-64 bg-orange-200/30 dark:bg-orange-500/10 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              <Sparkles className="h-10 w-10 sm:h-12 sm:w-12 text-amber-600 dark:text-amber-400 mx-auto mb-4 sm:mb-6" />
              <h2 className="font-serif text-2xl sm:text-3xl md:text-5xl mb-4 sm:mb-6 px-4">
                Begin Your Journey to Serenity
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
                Explore our collection and find the perfect candle to transform your space 
                into a haven of peace and tranquility.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
                <Link to="/shop" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto px-8 sm:px-10 py-6 sm:py-7 text-sm sm:text-base hover:shadow-lg transition-all group">
                    Shop Now
                    <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link to="/contact" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 sm:px-10 py-6 sm:py-7 text-sm sm:text-base border-foreground/20 hover:border-foreground hover:bg-foreground hover:text-background transition-all">
                    Get in Touch
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      <ProductQuickView
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
