import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ListingPage } from './pages/ListingPage';
import { ProductPage } from './pages/ProductPage';
import { SearchPage } from './pages/SearchPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmedPage } from './pages/OrderConfirmedPage';
import { BlogIndexPage, BlogPostPage } from './pages/BlogPage';
import { InfoPage } from './pages/InfoPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import listingsData from './data/listings.json';
import blogsData from './data/blogs.json';
import infoPagesData from './data/infoPages.json';

function DynamicRoute() {
  const { slug: rawSlug } = useParams();
  const { productsById } = useStore();
  const slug = (rawSlug || '').replace(/\.html$/i, '');

  const product = productsById[slug];
  const listing = listingsData[slug];
  const post = blogsData.posts[slug];
  const info = infoPagesData[slug];

  useEffect(() => {
    if (product) document.title = `${product.name} | RAG Nutrition`;
    else if (listing) document.title = listing.title;
    else if (post) document.title = post.title;
    else if (info) document.title = info.title;
    else document.title = 'Page not found | RAG Nutrition';
  }, [product, listing, post, info]);

  if (rawSlug && /\.html$/i.test(rawSlug)) {
    return <Navigate to={slug === 'index' ? '/' : `/${slug}`} replace />;
  }

  if (product) return <ProductPage product={product} />;
  if (listing) return <ListingPage listing={listing} />;
  if (post) return <BlogPostPage post={post} />;
  if (info) return <InfoPage page={info} />;
  return <NotFoundPage />;
}

function Titled({ title, children }) {
  useEffect(() => {
    document.title = title;
  }, [title]);
  return children;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route
              path="/"
              element={
                <Titled title="RAG | Whey Protein, Creatine & Vitamins Online India">
                  <HomePage />
                </Titled>
              }
            />
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route
              path="/shop"
              element={
                <Titled title="Shop All Products | RAG Nutrition">
                  <ShopPage />
                </Titled>
              }
            />
            <Route path="/shop.html" element={<Navigate to="/shop" replace />} />
            <Route
              path="/search"
              element={
                <Titled title="Search Products | RAG Nutrition">
                  <SearchPage />
                </Titled>
              }
            />
            <Route path="/search.html" element={<Navigate to="/search" replace />} />
            <Route
              path="/cart"
              element={
                <Titled title="Your Basket | RAG Nutrition">
                  <CartPage />
                </Titled>
              }
            />
            <Route path="/cart.html" element={<Navigate to="/cart" replace />} />
            <Route
              path="/checkout"
              element={
                <Titled title="Secure Checkout | RAG Nutrition">
                  <CheckoutPage />
                </Titled>
              }
            />
            <Route path="/checkout.html" element={<Navigate to="/checkout" replace />} />
            <Route
              path="/order-confirmed"
              element={
                <Titled title="Order Confirmed | RAG Nutrition">
                  <OrderConfirmedPage />
                </Titled>
              }
            />
            <Route path="/order-confirmed.html" element={<Navigate to="/order-confirmed" replace />} />
            <Route
              path="/blog"
              element={
                <Titled title="Blog & Guides | RAG Nutrition">
                  <BlogIndexPage />
                </Titled>
              }
            />
            <Route path="/blog.html" element={<Navigate to="/blog" replace />} />
            <Route
              path="/login"
              element={
                <Titled title="Login | RAG Nutrition">
                  <LoginPage />
                </Titled>
              }
            />
            <Route path="/:slug" element={<DynamicRoute />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
}
