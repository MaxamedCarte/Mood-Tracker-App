import type { NextConfig } from "next";

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['example.com', 'another-domain.net', 'placehold.co'], // Example with multiple domains
  },
};

module.exports = nextConfig;
