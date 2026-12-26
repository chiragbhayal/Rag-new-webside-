import React from 'react';
import blogsData from '../data/blogs.json';

export function BlogIndexPage() {
  return <div dangerouslySetInnerHTML={{ __html: blogsData.indexHtml }} />;
}

export function BlogPostPage({ post }) {
  return <div dangerouslySetInnerHTML={{ __html: post.html }} />;
}
