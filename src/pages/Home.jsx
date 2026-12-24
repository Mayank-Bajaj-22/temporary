// import React, { useState, useEffect } from "react";
// import { AnimatePresence, motion } from "framer-motion";
// import { Link } from "react-router-dom";
// import {
//   ArrowRight,
//   Trees,
//   Hammer,
//   Sparkles,
//   ArrowUpRight,
//   ChevronRight,
// } from "lucide-react";

// import Container from "../components/ui/Container";
// import Button from "../components/ui/Button";
// import ProductCard from "../components/products/ProductCard";
// import { useProducts } from "../context/ProductContext";
// // import { categories } from "../data/categories";

// export default function Home() {
//   const { products, categories } = useProducts();

//   // HERO SLIDESHOW
//   const [heroIndex, setHeroIndex] = useState(0);

//   const heroImages = products
//     .filter((product) => product.available !== false)
//     .flatMap((product) =>
//       (product.images || []).filter(Boolean).map((src) => ({
//         src,
//         alt: product.name || "BuddhaHome Collection",
//       })),
//     );

//   // Create slides with ONLY 2 images
//   const heroSlides = [];

//   for (let i = 0; i < heroImages.length; i += 2) {
//     const images = heroImages.slice(i, i + 2);

//     // Pair the last remaining image with the first image
//     if (images.length === 1 && heroImages.length > 0) {
//       images.push(heroImages[0]);
//     }

//     if (images.length > 0) {
//       heroSlides.push(images);
//     }
//   }

//   const activeHeroSlide = heroSlides.length
//     ? heroSlides[heroIndex % heroSlides.length]
//     : [];

//   // Automatic slideshow
//   useEffect(() => {
//     if (heroSlides.length <= 1) return;

//     const interval = setInterval(() => {
//       setHeroIndex((current) => (current + 1) % heroSlides.length);
//     }, 9000);

//     return () => clearInterval(interval);
//   }, [heroSlides.length]);

//   // GROUP PRODUCTS BY COLLECTION

//   const normalizeSlug = (value) =>
//     String(value || "").trim().toLowerCase();

//   const getParentId = (category) =>
//     category?.parentId || category?.parent_id || null;

//   const rootCategory = categories.find(
//     (category) =>
//       normalizeSlug(category.name) === "collections" &&
//       !getParentId(category),
//   );

//   const collections = categories.filter(
//     (category) =>
//       getParentId(category) === rootCategory?.id &&
//       category.is_active !== false &&
//       category.isActive !== false,
//   );

//   const collectionSections = collections.map((collection) => {
//     const childCategories = categories.filter(
//       (category) =>
//         getParentId(category) === collection.id &&
//         category.is_active !== false &&
//         category.isActive !== false,
//     );

//     const childCategoryIds = new Set(
//       childCategories.map((category) => String(category.id)),
//     );

//     const childCategorySlugs = new Set(
//       childCategories.map((category) => normalizeSlug(category.slug)),
//     );

//     const collectionProducts = products
//       .filter((product) => {
//         if (product.available === false) return false;

//         const productCategoryId = product.categoryId
//           ? String(product.categoryId)
//           : "";

//         const productCategorySlug = normalizeSlug(product.categorySlug);

//         return (
//           (productCategoryId && childCategoryIds.has(productCategoryId)) ||
//           (!productCategoryId &&
//             childCategorySlugs.has(productCategorySlug))
//         );
//       })
//       .slice(0, 4);

//     return {
//       ...collection,
//       products: collectionProducts,
//     };
//   });

//   return (
//     <div className="pb-20">
//       {/* HERO SLIDESHOW */}
//       <section className="relative w-full h-[65vw] min-h-[260px] max-h-[360px] sm:h-[60vh] sm:min-h-[420px] sm:max-h-[760px] overflow-hidden bg-gradient-to-br from-[#F7F5F0] via-[#F1E8D9] to-[#E8DCC8]">
//         {activeHeroSlide.length > 0 && (
//           <AnimatePresence mode="wait">
//             <motion.div
//               key={heroIndex}
//               className="absolute inset-0 grid h-full w-full grid-cols-1 sm:grid-cols-2"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               transition={{ duration: 1 }}
//             >
//               {activeHeroSlide.map((item, index) => (
//                 <motion.div
//                   key={`${heroIndex}-${index}`}
//                   className={`relative h-full min-w-0 overflow-hidden bg-gradient-to-br from-[#FAF7F1] via-[#F0E6D6] to-[#E5D5BE] ${
//                     index === 0 ? "" : "hidden sm:block"
//                   }`}
//                   initial={{ scale: 1.06 }}
//                   animate={{ scale: 1 }}
//                   transition={{
//                     duration: 1.4,
//                     ease: "easeOut",
//                   }}
//                 >
//                   <img
//                     src={item.src}
//                     alt={item.alt}
//                     className="w-full h-full object-cover object-center"
//                   />
//                 </motion.div>
//               ))}
//             </motion.div>
//           </AnimatePresence>
//         )}

//         {/* Image Overlay */}
//         <div className="absolute inset-0 bg-black/15 pointer-events-none" />

//         {/* Explore Button */}
//         <Link
//           to="/products"
//           aria-label="Explore Collection"
//           className="group absolute z-20
//             inline-flex items-center justify-center gap-2 sm:gap-3
//             px-5 sm:px-7 py-3.5
//             rounded-full
//             border border-white/70
//             bg-black/20 backdrop-blur-sm
//             text-white
//             text-[10px] sm:text-xs
//             font-medium tracking-[0.12em] sm:tracking-[0.22em]
//             whitespace-nowrap
//             overflow-hidden
//             transition-all duration-500
//             hover:bg-[#F7F5F0]
//             hover:text-[#281A10]
//             hover:border-[#B69A63]
//             hover:shadow-xl
//             left-1/2 -translate-x-1/2 bottom-[18%]
//             sm:left-1/2 sm:-translate-x-1/2 sm:bottom-[18%]"
//         >
//           <span className="relative inline-block h-[1.5em] whitespace-nowrap shrink-0 overflow-hidden leading-[1.5]">
//             <span className="block transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
//               EXPLORE COLLECTION
//             </span>

//             <span className="absolute left-0 top-full whitespace-nowrap transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
//               EXPLORE COLLECTION
//             </span>
//           </span>

//           <ArrowUpRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
//         </Link>
//       </section>

//   {/* COLLECTION PRODUCT SECTIONS */}

//   {collectionSections.map((collection) => {
//     const collectionProducts = collection.products;

//     if (collectionProducts.length === 0) return null;

//     return (
//       <section
//         key={collection.id}
//         className="py-14 sm:py-20 border-b border-[#E8E3D9] last:border-b-0"
//       >
//         <Container>
//           {/* Section Header */}
//           <div className="flex items-end justify-between mb-8 sm:mb-10">
//             <div>
//               <h2 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-semibold tracking-normal text-[#29251F] lowercase">
//                 {collection.name}
//               </h2>

//               <p className="mt-1.5 text-sm text-[#777166] max-w-lg leading-relaxed hidden sm:block">
//                 {collection.description ||
//                   `Explore our handcrafted ${collection.name} collection.`}
//               </p>
//             </div>

//             <Link
//               to={`/categories/${collection.slug}`}
//               className="group hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#76501F] hover:text-[#281A10] transition-colors border-b border-[#76501F]/40 hover:border-[#281A10] pb-0.5 shrink-0 ml-6"
//             >
//               <span className="relative inline-block h-[1.5em] overflow-hidden leading-[1.5]">
//                 <span className="block transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
//                   View All
//                 </span>

//                 <span className="absolute left-0 top-full whitespace-nowrap transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
//                   View All
//                 </span>
//               </span>

//               <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
//             </Link>
//           </div>

//           {/* Products Grid */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
//             {collectionProducts.map((product, index) => (
//               <ProductCard
//                 key={product.id || product.slug}
//                 product={{
//                   ...product,
//                   animationIndex: index,
//                 }}
//               />
//             ))}
//           </div>

//           {/* View All Button */}
//           <div className="mt-10 text-center">
//             <Link
//               to={`/categories/${collection.slug}`}
//               className="group inline-flex items-center justify-center gap-2 px-10 py-3 bg-[#281A10] text-[#F7F5F0] text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#76501F] transition-colors duration-300 rounded-sm"
//             >
//               <span className="relative inline-block h-[1.5em] overflow-hidden leading-[1.5]">
//                 <span className="block transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
//                   View All
//                 </span>

//                 <span className="absolute left-0 top-full whitespace-nowrap transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
//                   View All
//                 </span>
//               </span>

//               <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
//             </Link>
//           </div>
//         </Container>
//       </section>
//     );
//   })}

//       {/* BRAND STORY SECTION */}
//       <section className="bg-[#281A10] text-[#F7F5F0] overflow-hidden">
//         <div className="grid grid-cols-1 lg:grid-cols-2">
//           {/* LEFT — BRAND IMAGE */}
//           <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[560px] overflow-hidden">
//             <motion.img
//               src="/images/buddhahome/rustic-wooden-stand-tray.png"
//               alt="BuddhaHome handcrafted wooden products"
//               loading="lazy"
//               className="absolute inset-0 w-full h-full object-cover object-center"
//               initial={{ scale: 1.08 }}
//               whileInView={{ scale: 1 }}
//               viewport={{ once: true, amount: 0.2 }}
//               transition={{
//                 duration: 1.6,
//                 ease: [0.22, 1, 0.36, 1],
//               }}
//             />

//             {/* Mobile Image Overlay */}
//             <div className="absolute inset-0 bg-gradient-to-t from-[#281A10]/60 via-transparent to-transparent lg:hidden" />
//           </div>

//           {/* RIGHT — BRAND CONTENT */}
//           <motion.div
//             className="flex flex-col justify-center p-8 sm:p-12 lg:p-16 xl:p-20 space-y-7"
//             initial={{ opacity: 0, x: 40 }}
//             whileInView={{ opacity: 1, x: 0 }}
//             viewport={{ once: false, amount: 0.2 }}
//             transition={{
//               duration: 1,
//               delay: 0.35,
//               ease: [0.22, 1, 0.36, 1],
//             }}
//           >
//             {/* Small Label */}
//             <div className="flex items-center gap-3">
//               <span className="w-8 h-[1px] bg-[#B69A63]" />
//               <span className="text-[#B69A63] text-xs tracking-[0.25em] uppercase">
//                 Our Story
//               </span>
//             </div>

//             {/* Heading */}
//             <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.2] font-medium">
//               The Beauty of
//               <br />
//               <span className="text-[#B69A63] italic">Handmade Living</span>
//             </h2>

//             {/* Description */}
//             <p className="text-[#D5CCBF] text-sm sm:text-base leading-8 max-w-xl">
//               At BuddhaHome, we believe that the beauty of a home lies in the
//               little details. Every creation reflects the warmth of natural
//               materials, the skill of thoughtful craftsmanship, and the charm of
//               timeless design.
//             </p>

//             <p className="text-[#D5CCBF] text-sm sm:text-base leading-8 max-w-xl">
//               From handcrafted wooden pieces to thoughtfully curated home
//               accessories, each product brings a sense of warmth, character, and
//               individuality to your space.
//             </p>

//             {/* Decorative Divider */}
//             <div className="w-16 h-[1px] bg-[#B69A63]/70" />

//             {/* Explore Button */}
//             <Link
//               to="/about"
//               className="group inline-flex items-center gap-4 w-fit text-[#F7F5F0] text-xs tracking-[0.18em] uppercase"
//             >
//               <span className="relative pb-2">
//                 Discover Our Story
//                 <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#B69A63] origin-left transition-transform duration-500 group-hover:scale-x-0" />
//               </span>

//               <span className="w-9 h-9 rounded-full border border-[#B69A63]/60 flex items-center justify-center transition-all duration-500 group-hover:bg-[#B69A63] group-hover:text-[#281A10] group-hover:translate-x-1">
//                 <ArrowRight size={15} />
//               </span>
//             </Link>
//           </motion.div>
//         </div>
//       </section>

//       {/* CRAFTSMANSHIP VALUES */}
//       <section className="relative py-16 sm:py-20 border-b border-[#E8E3D9] overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#FAF8F3] to-[#F7F5F0]">
//         <Container>
//           {/* Section Heading */}
//           <motion.div
//             className="text-center max-w-xl mx-auto mb-12 sm:mb-14"
//             initial={{ opacity: 0, y: 25 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             viewport={{ once: true, amount: 0.4 }}
//             transition={{
//               duration: 0.8,
//               ease: [0.22, 1, 0.36, 1],
//             }}
//           >
//             <span className="text-xs font-semibold tracking-[0.2em] text-[#76501F] uppercase">
//               The BuddhaHome Standard
//             </span>

//             <h2 className="text-2xl sm:text-3xl font-serif text-[#29251F] mt-3 leading-snug">
//               Built on Reverence for Raw Wood & Stone
//             </h2>

//             <p className="mt-3 text-sm text-[#777166] leading-relaxed">
//               Thoughtful craftsmanship, natural materials and timeless quality
//               in every creation.
//             </p>
//           </motion.div>

//           {/* Cards Container */}
//           <motion.div
//             className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8"
//             variants={{
//               hidden: {},
//               visible: {
//                 transition: {
//                   staggerChildren: 0.18,
//                 },
//               },
//             }}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.2 }}
//           >
//             {/* CARD 1 */}
//             <motion.div
//               variants={{
//                 hidden: { opacity: 0, y: 35 },
//                 visible: {
//                   opacity: 1,
//                   y: 0,
//                   transition: {
//                     duration: 0.75,
//                     ease: [0.22, 1, 0.36, 1],
//                   },
//                 },
//               }}
//               whileHover={{
//                 y: -7,
//                 transition: { duration: 0.35, ease: "easeOut" },
//               }}
//               className="group relative p-8 sm:p-9 rounded-2xl bg-white/80 border border-[#E8E3D9] text-center space-y-5 shadow-sm hover:border-[#B69A63] hover:shadow-[0_18px_45px_rgba(40,26,16,0.08)] transition-[border-color,box-shadow] duration-500"
//             >
//               <motion.div
//                 whileHover={{
//                   scale: 1.08,
//                   rotate: -5,
//                   borderColor: "#B69A63",
//                   boxShadow: "0 0 0 5px rgba(182,154,99,0.10)",
//                 }}
//                 transition={{ duration: 0.4, ease: "easeOut" }}
//                 className="w-16 h-16 mx-auto rounded-full bg-[#F7F5F0] border border-[#E8E3D9] flex items-center justify-center text-[#76501F] transition-colors duration-500"
//               >
//                 <Hammer className="w-6 h-6 stroke-[1.5]" />
//               </motion.div>

//               <h3 className="font-serif text-xl text-[#29251F]">
//                 Thoughtfully Handcrafted
//               </h3>

//               <p className="text-sm text-[#777166] leading-relaxed">
//                 Every joint, bevel, and contour is hand-shaped by artisans who
//                 respect traditional joinery methods that endure through
//                 generations.
//               </p>

//               <div className="w-8 h-[1px] bg-[#B69A63]/60 mx-auto transition-all duration-500 group-hover:w-14" />
//             </motion.div>

//             {/* CARD 2 */}
//             <motion.div
//               variants={{
//                 hidden: { opacity: 0, y: 35 },
//                 visible: {
//                   opacity: 1,
//                   y: 0,
//                   transition: {
//                     duration: 0.75,
//                     ease: [0.22, 1, 0.36, 1],
//                   },
//                 },
//               }}
//               whileHover={{
//                 y: -7,
//                 transition: { duration: 0.35, ease: "easeOut" },
//               }}
//               className="group relative p-8 sm:p-9 rounded-2xl bg-white/80 border border-[#E8E3D9] text-center space-y-5 shadow-sm hover:border-[#B69A63] hover:shadow-[0_18px_45px_rgba(40,26,16,0.08)] transition-[border-color,box-shadow] duration-500"
//             >
//               <motion.div
//                 whileHover={{
//                   scale: 1.08,
//                   rotate: 5,
//                   borderColor: "#B69A63",
//                   boxShadow: "0 0 0 5px rgba(182,154,99,0.10)",
//                 }}
//                 transition={{ duration: 0.4, ease: "easeOut" }}
//                 className="w-16 h-16 mx-auto rounded-full bg-[#F7F5F0] border border-[#E8E3D9] flex items-center justify-center text-[#76501F] transition-colors duration-500"
//               >
//                 <Trees className="w-6 h-6 stroke-[1.5]" />
//               </motion.div>

//               <h3 className="font-serif text-xl text-[#29251F]">
//                 Natural Material Character
//               </h3>

//               <p className="text-sm text-[#777166] leading-relaxed">
//                 We celebrate genuine grain irregularities, growth rings, and
//                 honed travertine pockets instead of masking them behind
//                 synthetic coatings.
//               </p>

//               <div className="w-8 h-[1px] bg-[#B69A63]/60 mx-auto transition-all duration-500 group-hover:w-14" />
//             </motion.div>

//             {/* CARD 3 */}
//             <motion.div
//               variants={{
//                 hidden: { opacity: 0, y: 35 },
//                 visible: {
//                   opacity: 1,
//                   y: 0,
//                   transition: {
//                     duration: 0.75,
//                     ease: [0.22, 1, 0.36, 1],
//                   },
//                 },
//               }}
//               whileHover={{
//                 y: -7,
//                 transition: { duration: 0.35, ease: "easeOut" },
//               }}
//               className="group relative p-8 sm:p-9 rounded-2xl bg-white/80 border border-[#E8E3D9] text-center space-y-5 shadow-sm hover:border-[#B69A63] hover:shadow-[0_18px_45px_rgba(40,26,16,0.08)] transition-[border-color,box-shadow] duration-500"
//             >
//               <motion.div
//                 whileHover={{
//                   scale: 1.08,
//                   rotate: -5,
//                   borderColor: "#B69A63",
//                   boxShadow: "0 0 0 5px rgba(182,154,99,0.10)",
//                 }}
//                 transition={{ duration: 0.4, ease: "easeOut" }}
//                 className="w-16 h-16 mx-auto rounded-full bg-[#F7F5F0] border border-[#E8E3D9] flex items-center justify-center text-[#76501F] transition-colors duration-500"
//               >
//                 <Sparkles className="w-6 h-6 stroke-[1.5]" />
//               </motion.div>

//               <h3 className="font-serif text-xl text-[#29251F]">
//                 Food-Safe Organic Finishes
//               </h3>

//               <p className="text-sm text-[#777166] leading-relaxed">
//                 Finished with natural botanical oils and beeswax buffs that
//                 enhance tactile warmth without releasing toxic chemical fumes.
//               </p>

//               <div className="w-8 h-[1px] bg-[#B69A63]/60 mx-auto transition-all duration-500 group-hover:w-14" />
//             </motion.div>
//           </motion.div>
//         </Container>
//       </section>

//       {/* BESPOKE ENQUIRY — EDITORIAL CTA */}
//       <section className="relative py-16 sm:py-20 overflow-hidden">
//         <Container>
//           {/* Main CTA Wrapper */}
//           <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#B69A63]/25 bg-gradient-to-br from-[#F7F5F0] via-[#F3EEDF] to-[#EFEAD8]">
//             {/* Background Decoration */}
//             <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-[#B69A63]/[0.06] blur-3xl pointer-events-none" />

//             <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[#76501F]/[0.04] blur-3xl pointer-events-none" />

//             {/* Gold Divider */}
//             <motion.div
//               className="absolute top-0 left-0 h-[2px] bg-[#B69A63]"
//               initial={{ width: "0%" }}
//               whileInView={{ width: "100%" }}
//               viewport={{ once: false }}
//               transition={{
//                 duration: 1.2,
//                 ease: [0.22, 1, 0.36, 1],
//               }}
//             />

//             {/* CTA Content */}
//             <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10 p-8 sm:p-12 lg:p-16">
//               {/* LEFT — EDITORIAL TEXT */}
//               <motion.div
//                 className="max-w-2xl space-y-4 text-center md:text-left"
//                 initial={{ opacity: 0, y: 30 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 viewport={{ once: true, amount: 0.3 }}
//                 transition={{
//                   duration: 0.9,
//                   ease: [0.22, 1, 0.36, 1],
//                 }}
//               >
//                 <div className="flex items-center justify-center md:justify-start gap-3">
//                   <span className="w-7 h-[1px] bg-[#B69A63]" />

//                   <span className="text-[10px] sm:text-xs font-semibold tracking-[0.22em] text-[#76501F] uppercase">
//                     Custom Commissions & Inquiries
//                   </span>
//                 </div>

//                 <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl xl:text-[42px] leading-[1.2] text-[#281A10]">
//                   Have a Specific Dimension or Wood Species in Mind?
//                 </h2>

//                 <p className="text-sm sm:text-base text-[#777166] leading-7 max-w-xl mx-auto md:mx-0">
//                   Connect directly with our workshop for bespoke sizing, custom
//                   live-edge platters, or architectural wood and stone
//                   installations.
//                 </p>

//                 <div className="pt-2 flex justify-center md:justify-start">
//                   <div className="w-12 h-[1px] bg-[#B69A63]/70" />
//                 </div>
//               </motion.div>

//               {/* RIGHT — CONTACT BUTTON */}
//               <motion.div
//                 className="relative shrink-0"
//                 initial={{ opacity: 0, x: 35 }}
//                 whileInView={{ opacity: 1, x: 0 }}
//                 viewport={{ once: true, amount: 0.3 }}
//                 transition={{
//                   duration: 0.9,
//                   delay: 0.2,
//                   ease: [0.22, 1, 0.36, 1],
//                 }}
//               >
//                 <Button
//                   to="/contact"
//                   variant="primary"
//                   size="lg"
//                   className="group"
//                 >
//                   <span className="inline-flex items-center gap-3">
//                     Contact Workshop
//                     <ArrowRight
//                       size={16}
//                       className="transition-transform duration-300 group-hover:translate-x-1"
//                     />
//                   </span>
//                 </Button>
//               </motion.div>
//             </div>
//           </div>
//         </Container>
//       </section>
//     </div>
//   );
// }

import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Trees,
  Hammer,
  Sparkles,
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
} from "lucide-react";

import Container from "../components/ui/Container";
import Button from "../components/ui/Button";
import ProductCard from "../components/products/ProductCard";
import { useProducts } from "../context/ProductContext";
// import { categories } from "../data/categories";

// Vite public assets: do not include /public in the URL.
const image = (file) =>
  `${import.meta.env.BASE_URL}images/${encodeURIComponent(file)}`;
const HERO = [
  {
    file: "Warm Walnut Tableware Still Life.png",
    title: "The Art of Handmade Living",
  },
  {
    file: "Botanical Wooden Serveware Collection.png",
    title: "Inspired by Nature",
  },
  {
    file: "Travertine Serveware with Burgundy Botanicals.png",
    title: "Timeless Natural Beauty",
  },
  {
    file: "Handcrafted Navy and Cream Tableware Still Life.png",
    title: "Thoughtfully Crafted Details",
  },
];
const COLLECTIONS = [
  {
    title: "Solid Wood",
    slug: "solid-wood",
    file: "Warm Wooden Board Collection Display.png",
  },
  {
    title: "Hand Painted & Resin",
    slug: "hand-painted-resin",
    file: "Handcrafted Floral Wooden Tableware Set.png",
  },
  {
    title: "Marble & Stone",
    slug: "marble-stone",
    file: "Travertine Serveware with Burgundy Botanicals.png",
  },
];
const SIGNATURES = [
  {
    title: "Strawberry Gingham",
    file: "Strawberry Gingham Kitchen Collection.png",
  },
  {
    title: "Blueberry Stripe",
    file: "Blueberry Stripe Wooden Serveware Set.png",
  },
  {
    title: "Everyday Kitchen Stories",
    file: "Strawberry Gingham Kitchenware Collection.png",
  },
  {
    title: "Playful Wooden Creations",
    file: "Whimsical Wooden Animal Board Collection.png",
  },
];
function SectionHeading({ eyebrow, title }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="text-center mb-9 sm:mb-12"
    >
      <p className="text-xs uppercase tracking-[0.2em] text-[#76501F] mb-3">
        {eyebrow}
      </p>
      <h2 className="font-serif text-3xl sm:text-5xl text-[#281A10]">
        {title}
      </h2>
    </motion.div>
  );
}
function ImageCard({ file, title, to }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65 }}
    >
      <Link
        to={to}
        className="group block h-full bg-white overflow-hidden rounded-xl border border-[#E8E3D9] p-2 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-500"
      >
        <div className="overflow-hidden rounded-lg aspect-[4/3] bg-[#F7F5F0]">
          <img
            src={image(file)}
            alt={title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-[1.02]"
          />
        </div>
        <div className="flex items-center justify-between gap-3 p-5 sm:p-6">
          <h3 className="font-serif text-xl sm:text-2xl text-[#281A10]">
            {title}
          </h3>
          <ArrowUpRight
            size={20}
            className="shrink-0 text-[#76501F] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </div>
      </Link>
    </motion.div>
  );
}

export default function Home() {
  const { products, categories } = useProducts();

  const [heroIndex, setHeroIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    if (paused || hovered) return;
    const timer = setInterval(
      () => setHeroIndex((i) => (i + 1) % HERO.length),
      4500,
    );
    return () => clearInterval(timer);
  }, [paused, hovered, heroIndex]);
  const activeHero = HERO[heroIndex];

  // GROUP PRODUCTS BY COLLECTION

  const normalizeSlug = (value) =>
    String(value || "")
      .trim()
      .toLowerCase();

  const getParentId = (category) =>
    category?.parentId || category?.parent_id || null;

  const rootCategory = categories.find(
    (category) =>
      normalizeSlug(category.name) === "collections" && !getParentId(category),
  );

  const collections = categories.filter(
    (category) =>
      rootCategory &&
      getParentId(category) === rootCategory.id &&
      category.is_active !== false &&
      category.isActive !== false,
  );

  const collectionSections = collections.map((collection) => {
    const childCategories = categories.filter(
      (category) =>
        getParentId(category) === collection.id &&
        category.is_active !== false &&
        category.isActive !== false,
    );

    const childCategoryIds = new Set(
      childCategories.map((category) => String(category.id)),
    );

    const childCategorySlugs = new Set(
      childCategories.map((category) => normalizeSlug(category.slug)),
    );

    const collectionProducts = products
      .filter((product) => {
        if (product.available === false) return false;

        const productCategoryId = product.categoryId
          ? String(product.categoryId)
          : "";

        const productCategorySlug = normalizeSlug(product.categorySlug);

        return (
          (productCategoryId && childCategoryIds.has(productCategoryId)) ||
          (!productCategoryId && childCategorySlugs.has(productCategorySlug))
        );
      })
      .slice(0, 4);

    return {
      ...collection,
      products: collectionProducts,
    };
  });

  return (
    <div className="pb-20">
      {/* Image-first hero */}
      <section className="px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <div
          aria-label="Collection slideshow"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setHovered(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false);
          }}
          className="relative isolate overflow-hidden rounded-xl sm:rounded-2xl bg-[#281A10] shadow-sm h-[65vw] min-h-[240px] max-h-[480px] md:h-[76vh] md:max-h-[850px]"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={activeHero.file}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1 }}
            >
              <img
                src={image(activeHero.file)}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-40"
              />
              <img
                src={image(activeHero.file)}
                alt={activeHero.title}
                fetchPriority={heroIndex === 0 ? "high" : "auto"}
                className="relative w-full h-full object-contain object-center"
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute bottom-5 sm:bottom-8 inset-x-0 flex justify-center">
            <motion.div
              whileHover={{ scale: 1.045 }}
              whileTap={{ scale: 0.96 }}
            >
              <Link
                to="/products"
                className="group relative overflow-hidden inline-flex items-center gap-3 rounded-full bg-[#F7F5F0] text-[#281A10] px-5 sm:px-8 py-3 sm:py-4 shadow-lg text-[10px] sm:text-xs font-semibold tracking-widest uppercase transition-colors duration-300 hover:bg-[#B69A63] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span>Explore Collection</span>
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </motion.div>
          </div>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() =>
              setHeroIndex((i) => (i + HERO.length - 1) % HERO.length)
            }
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/30 text-white p-2 hover:bg-black/60"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setHeroIndex((i) => (i + 1) % HERO.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/30 text-white p-2 hover:bg-black/60"
          >
            <ChevronRight size={20} />
          </button>
          <button
            type="button"
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            onClick={() => setPaused((p) => !p)}
            className="absolute top-3 right-3 rounded-full bg-black/30 text-white w-9 h-9 flex items-center justify-center hover:bg-black/60"
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      </section>

      <section className="py-14 sm:py-20 bg-[#F7F5F0]">
        <Container>
          <SectionHeading
            eyebrow="Natural materials · Timeless design"
            title="Explore Our Collections"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {COLLECTIONS.map((item) => {
              const category = collections.find(
                (c) =>
                  normalizeSlug(c.slug) === item.slug ||
                  normalizeSlug(c.name) === normalizeSlug(item.title),
              );
              return (
                <ImageCard
                  key={item.slug}
                  {...item}
                  to={category ? `/categories/${category.slug}` : "/products"}
                />
              );
            })}
          </div>
        </Container>
      </section>

      {/* COLLECTION PRODUCT SECTIONS */}

      {collectionSections.map((collection) => {
        const collectionProducts = collection.products;

        if (collectionProducts.length === 0) return null;

        return (
          <section
            key={collection.id}
            className="py-14 sm:py-20 border-b border-[#E8E3D9] last:border-b-0"
          >
            <Container>
              {/* Section Header */}
              <div className="flex items-end justify-between mb-8 sm:mb-10">
                <div>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-semibold tracking-normal text-[#29251F]">
                    {collection.name}
                  </h2>

                  <p className="mt-1.5 text-sm text-[#777166] max-w-lg leading-relaxed hidden sm:block">
                    {collection.description ||
                      `Explore our handcrafted ${collection.name} collection.`}
                  </p>
                </div>

                <Link
                  to={`/categories/${collection.slug}`}
                  className="group hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#76501F] hover:text-[#281A10] transition-colors border-b border-[#76501F]/40 hover:border-[#281A10] pb-0.5 shrink-0 ml-6"
                >
                  <span className="relative inline-block h-[1.5em] overflow-hidden leading-[1.5]">
                    <span className="block transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
                      View All
                    </span>

                    <span className="absolute left-0 top-full whitespace-nowrap transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
                      View All
                    </span>
                  </span>

                  <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                {collectionProducts.map((product, index) => (
                  <ProductCard
                    key={product.id || product.slug}
                    product={{
                      ...product,
                      animationIndex: index,
                    }}
                    className="rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
                  />
                ))}
              </div>

              {/* View All Button */}
              <div className="mt-10 text-center">
                <Link
                  to={`/categories/${collection.slug}`}
                  className="group inline-flex items-center justify-center gap-2 px-10 py-3 bg-[#281A10] text-[#F7F5F0] text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#76501F] transition-colors duration-300 rounded-full"
                >
                  <span className="relative inline-block h-[1.5em] overflow-hidden leading-[1.5]">
                    <span className="block transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
                      View All
                    </span>

                    <span className="absolute left-0 top-full whitespace-nowrap transition-transform duration-500 ease-[0.22,1,0.36,1] group-hover:-translate-y-full">
                      View All
                    </span>
                  </span>

                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </Container>
          </section>
        );
      })}

      {/* Signature editorial gallery */}
      <section className="py-14 sm:py-20 bg-[#F7F5F0]">
        <Container>
          <SectionHeading
            eyebrow="Distinctive details"
            title="Signature Collections"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SIGNATURES.map((item) => (
              <ImageCard key={item.file} {...item} to="/products" />
            ))}
          </div>
        </Container>
      </section>
      <section className="grid md:grid-cols-2 bg-[#EAE3D6] mx-3 sm:mx-6 lg:mx-8 my-6 rounded-2xl overflow-hidden">
        <motion.img
          src={image("Olive Branch Serving Collection.png")}
          alt="Olive branch serving collection"
          loading="lazy"
          className="w-full aspect-[4/3] md:h-full object-cover"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        />
        <div className="flex flex-col justify-center items-start p-8 sm:p-14 lg:p-20 gap-5">
          <span className="text-xs tracking-[0.2em] uppercase text-[#76501F]">
            Inspired by nature
          </span>
          <h2 className="font-serif text-4xl lg:text-5xl text-[#281A10]">
            Crafted for Everyday Living
          </h2>
          <p className="text-[#777166] leading-7">
            Bring natural textures, thoughtful details and a touch of artistry
            to your everyday rituals.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 border-b border-[#76501F] pb-2 text-sm text-[#76501F]"
          >
            Explore serveware <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      {/* BRAND STORY SECTION */}
      <section className="bg-[#281A10] text-[#F7F5F0] overflow-hidden rounded-2xl mx-3 sm:mx-6 lg:mx-8 my-6">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* LEFT — BRAND IMAGE */}
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[560px] overflow-hidden">
            <motion.img
              src={image("Rustic Patterned Charcuterie Board Display.png")}
              alt="BuddhaHome handcrafted wooden products"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center"
              initial={{ scale: 1.08 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 1.6,
                ease: [0.22, 1, 0.36, 1],
              }}
            />

            {/* Mobile Image Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#281A10]/60 via-transparent to-transparent lg:hidden" />
          </div>

          {/* RIGHT — BRAND CONTENT */}
          <motion.div
            className="flex flex-col justify-center p-8 sm:p-12 lg:p-16 xl:p-20 space-y-7"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{
              duration: 1,
              delay: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {/* Small Label */}
            <div className="flex items-center gap-3">
              <span className="w-8 h-[1px] bg-[#B69A63]" />
              <span className="text-[#B69A63] text-xs tracking-[0.25em] uppercase">
                Our Story
              </span>
            </div>

            {/* Heading */}
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.2] font-medium">
              The Beauty of
              <br />
              <span className="text-[#B69A63] italic">Handmade Living</span>
            </h2>

            {/* Description */}
            <p className="text-[#D5CCBF] text-sm sm:text-base leading-8 max-w-xl">
              At BuddhaHome, we believe that the beauty of a home lies in the
              little details. Every creation reflects the warmth of natural
              materials, the skill of thoughtful craftsmanship, and the charm of
              timeless design.
            </p>

            <p className="text-[#D5CCBF] text-sm sm:text-base leading-8 max-w-xl">
              From handcrafted wooden pieces to thoughtfully curated home
              accessories, each product brings a sense of warmth, character, and
              individuality to your space.
            </p>

            {/* Decorative Divider */}
            <div className="w-16 h-[1px] bg-[#B69A63]/70" />

            {/* Explore Button */}
            <Link
              to="/about"
              className="group inline-flex items-center gap-4 w-fit text-[#F7F5F0] text-xs tracking-[0.18em] uppercase"
            >
              <span className="relative pb-2">
                Discover Our Story
                <span className="absolute bottom-0 left-0 w-full h-[1px] bg-[#B69A63] origin-left transition-transform duration-500 group-hover:scale-x-0" />
              </span>

              <span className="w-9 h-9 rounded-full border border-[#B69A63]/60 flex items-center justify-center transition-all duration-500 group-hover:bg-[#B69A63] group-hover:text-[#281A10] group-hover:translate-x-1">
                <ArrowRight size={15} />
              </span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CRAFTSMANSHIP VALUES */}
      <section className="relative py-16 sm:py-20 border-b border-[#E8E3D9] overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#FAF8F3] to-[#F7F5F0]">
        <Container>
          {/* Section Heading */}
          <motion.div
            className="text-center max-w-xl mx-auto mb-12 sm:mb-14"
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <span className="text-xs font-semibold tracking-[0.2em] text-[#76501F] uppercase">
              The BuddhaHome Standard
            </span>

            <h2 className="text-2xl sm:text-3xl font-serif text-[#29251F] mt-3 leading-snug">
              Built on Reverence for Raw Wood & Stone
            </h2>

            <p className="mt-3 text-sm text-[#777166] leading-relaxed">
              Thoughtful craftsmanship, natural materials and timeless quality
              in every creation.
            </p>
          </motion.div>

          {/* Cards Container */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8"
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.18,
                },
              },
            }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            {/* CARD 1 */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 35 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 0.75,
                    ease: [0.22, 1, 0.36, 1],
                  },
                },
              }}
              whileHover={{
                y: -7,
                transition: { duration: 0.35, ease: "easeOut" },
              }}
              className="group relative p-8 sm:p-9 rounded-2xl bg-white/80 border border-[#E8E3D9] text-center space-y-5 shadow-sm hover:border-[#B69A63] hover:shadow-[0_18px_45px_rgba(40,26,16,0.08)] transition-[border-color,box-shadow] duration-500"
            >
              <motion.div
                whileHover={{
                  scale: 1.08,
                  rotate: -5,
                  borderColor: "#B69A63",
                  boxShadow: "0 0 0 5px rgba(182,154,99,0.10)",
                }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="w-16 h-16 mx-auto rounded-full bg-[#F7F5F0] border border-[#E8E3D9] flex items-center justify-center text-[#76501F] transition-colors duration-500"
              >
                <Hammer className="w-6 h-6 stroke-[1.5]" />
              </motion.div>

              <h3 className="font-serif text-xl text-[#29251F]">
                Thoughtfully Handcrafted
              </h3>

              <p className="text-sm text-[#777166] leading-relaxed">
                Every joint, bevel, and contour is hand-shaped by artisans who
                respect traditional joinery methods that endure through
                generations.
              </p>

              <div className="w-8 h-[1px] bg-[#B69A63]/60 mx-auto transition-all duration-500 group-hover:w-14" />
            </motion.div>

            {/* CARD 2 */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 35 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 0.75,
                    ease: [0.22, 1, 0.36, 1],
                  },
                },
              }}
              whileHover={{
                y: -7,
                transition: { duration: 0.35, ease: "easeOut" },
              }}
              className="group relative p-8 sm:p-9 rounded-2xl bg-white/80 border border-[#E8E3D9] text-center space-y-5 shadow-sm hover:border-[#B69A63] hover:shadow-[0_18px_45px_rgba(40,26,16,0.08)] transition-[border-color,box-shadow] duration-500"
            >
              <motion.div
                whileHover={{
                  scale: 1.08,
                  rotate: 5,
                  borderColor: "#B69A63",
                  boxShadow: "0 0 0 5px rgba(182,154,99,0.10)",
                }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="w-16 h-16 mx-auto rounded-full bg-[#F7F5F0] border border-[#E8E3D9] flex items-center justify-center text-[#76501F] transition-colors duration-500"
              >
                <Trees className="w-6 h-6 stroke-[1.5]" />
              </motion.div>

              <h3 className="font-serif text-xl text-[#29251F]">
                Natural Material Character
              </h3>

              <p className="text-sm text-[#777166] leading-relaxed">
                We celebrate genuine grain irregularities, growth rings, and
                honed travertine pockets instead of masking them behind
                synthetic coatings.
              </p>

              <div className="w-8 h-[1px] bg-[#B69A63]/60 mx-auto transition-all duration-500 group-hover:w-14" />
            </motion.div>

            {/* CARD 3 */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 35 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 0.75,
                    ease: [0.22, 1, 0.36, 1],
                  },
                },
              }}
              whileHover={{
                y: -7,
                transition: { duration: 0.35, ease: "easeOut" },
              }}
              className="group relative p-8 sm:p-9 rounded-2xl bg-white/80 border border-[#E8E3D9] text-center space-y-5 shadow-sm hover:border-[#B69A63] hover:shadow-[0_18px_45px_rgba(40,26,16,0.08)] transition-[border-color,box-shadow] duration-500"
            >
              <motion.div
                whileHover={{
                  scale: 1.08,
                  rotate: -5,
                  borderColor: "#B69A63",
                  boxShadow: "0 0 0 5px rgba(182,154,99,0.10)",
                }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="w-16 h-16 mx-auto rounded-full bg-[#F7F5F0] border border-[#E8E3D9] flex items-center justify-center text-[#76501F] transition-colors duration-500"
              >
                <Sparkles className="w-6 h-6 stroke-[1.5]" />
              </motion.div>

              <h3 className="font-serif text-xl text-[#29251F]">
                Food-Safe Organic Finishes
              </h3>

              <p className="text-sm text-[#777166] leading-relaxed">
                Finished with natural botanical oils and beeswax buffs that
                enhance tactile warmth without releasing toxic chemical fumes.
              </p>

              <div className="w-8 h-[1px] bg-[#B69A63]/60 mx-auto transition-all duration-500 group-hover:w-14" />
            </motion.div>
          </motion.div>
        </Container>
      </section>

      {/* BESPOKE ENQUIRY — EDITORIAL CTA */}
      <section className="relative py-16 sm:py-20 overflow-hidden">
        <Container>
          {/* Main CTA Wrapper */}
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#B69A63]/25 bg-gradient-to-br from-[#F7F5F0] via-[#F3EEDF] to-[#EFEAD8]">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-[#B69A63]/[0.06] blur-3xl pointer-events-none" />

            <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[#76501F]/[0.04] blur-3xl pointer-events-none" />

            {/* Gold Divider */}
            <motion.div
              className="absolute top-0 left-0 h-[2px] bg-[#B69A63]"
              initial={{ width: "0%" }}
              whileInView={{ width: "100%" }}
              viewport={{ once: false }}
              transition={{
                duration: 1.2,
                ease: [0.22, 1, 0.36, 1],
              }}
            />

            {/* CTA Content */}
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10 p-8 sm:p-12 lg:p-16">
              {/* LEFT — EDITORIAL TEXT */}
              <motion.div
                className="max-w-2xl space-y-4 text-center md:text-left"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.9,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="flex items-center justify-center md:justify-start gap-3">
                  <span className="w-7 h-[1px] bg-[#B69A63]" />

                  <span className="text-[10px] sm:text-xs font-semibold tracking-[0.22em] text-[#76501F] uppercase">
                    Custom Commissions & Inquiries
                  </span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl xl:text-[42px] leading-[1.2] text-[#281A10]">
                  Have a Specific Dimension or Wood Species in Mind?
                </h2>

                <p className="text-sm sm:text-base text-[#777166] leading-7 max-w-xl mx-auto md:mx-0">
                  Connect directly with our workshop for bespoke sizing, custom
                  live-edge platters, or architectural wood and stone
                  installations.
                </p>

                <div className="pt-2 flex justify-center md:justify-start">
                  <div className="w-12 h-[1px] bg-[#B69A63]/70" />
                </div>
              </motion.div>

              {/* RIGHT — CONTACT BUTTON */}
              <motion.div
                className="relative shrink-0"
                initial={{ opacity: 0, x: 35 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.9,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Button
                  to="/contact"
                  variant="primary"
                  size="lg"
                  className="group"
                >
                  <span className="inline-flex items-center gap-3">
                    Contact Workshop
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                </Button>
              </motion.div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
