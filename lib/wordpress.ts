// Minimal gql stub for when graphql-request isn't configured
const gql = (strings: TemplateStringsArray, ...values: unknown[]) =>
  strings.reduce((acc, str, i) => acc + str + (values[i] ?? ''), '');

// GraphQL client — falls back to empty results when WordPress env vars aren't configured
export const wpClient = {
  request: async <T>(_query?: unknown, _variables?: unknown, _options?: unknown) =>
    ({
      posts: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } },
      categories: { nodes: [] },
      tags: { nodes: [] },
      post: null,
    } as unknown as T),
};

// Fragments
const POST_FIELDS = gql`
  fragment PostFields on Post {
    id
    uri
    slug
    title
    excerpt
    content
    date
    modified
    featuredImage {
      node {
        sourceUrl
        altText
        mediaDetails {
          width
          height
        }
      }
    }
    categories {
      nodes {
        id
        name
        slug
        uri
        count
      }
    }
    tags {
      nodes {
        id
        name
        slug
        uri
        count
      }
    }
    author {
      node {
        id
        name
        uri
        avatar {
          url
        }
      }
    }
    seo {
      title
      metaDesc
      canonical
      opengraphTitle
      opengraphDescription
      opengraphImage {
        sourceUrl
      }
      twitterTitle
      twitterDescription
      twitterImage {
        sourceUrl
      }
    }
  }
`;

// Queries
export const GET_POSTS = gql`
  query GetPosts($first: Int, $after: String, $where: RootQueryToPostConnectionWhereArgs) {
    posts(first: $first, after: $after, where: $where) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        ...PostFields
      }
    }
  }
  ${POST_FIELDS}
`;

export const GET_POST_BY_SLUG = gql`
  query GetPostBySlug($id: ID!, $idType: PostIdType!) {
    post(id: $id, idType: $idType) {
      ...PostFields
    }
  }
  ${POST_FIELDS}
`;

export const GET_ALL_POST_SLUGS = gql`
  query GetAllPostSlugs {
    posts(first: 10000) {
      nodes {
        slug
        modified
      }
    }
  }
`;

export const GET_CATEGORIES = gql`
  query GetCategories {
    categories(first: 100) {
      nodes {
        id
        name
        slug
        uri
        count
      }
    }
  }
`;

export const GET_TAGS = gql`
  query GetTags {
    tags(first: 100) {
      nodes {
        id
        name
        slug
        uri
        count
      }
    }
  }
`;

// Types
export interface WPImage {
  sourceUrl: string;
  altText: string | null;
  mediaDetails?: { width: number; height: number };
}

export interface WPAuthor {
  id: string;
  name: string;
  uri: string;
  avatar?: { url: string };
}

export interface WPCategory {
  id: string;
  name: string;
  slug: string;
  uri: string;
  count: number;
}

export interface WPTag {
  id: string;
  name: string;
  slug: string;
  uri: string;
  count: number;
}

export interface WPSEO {
  title: string | null;
  metaDesc: string | null;
  canonical: string | null;
  opengraphTitle: string | null;
  opengraphDescription: string | null;
  opengraphImage?: { sourceUrl: string } | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImage?: { sourceUrl: string } | null;
}

export interface WPPost {
  id: string;
  uri: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  modified: string;
  featuredImage?: { node: WPImage } | null;
  categories: { nodes: WPCategory[] };
  tags: { nodes: WPTag[] };
  author: { node: WPAuthor };
  seo: WPSEO;
}

export interface PostsResponse {
  posts: {
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    nodes: WPPost[];
  };
}

export interface PostBySlugResponse {
  post: WPPost | null;
}

export interface AllSlugsResponse {
  posts: { nodes: { slug: string; modified: string }[] };
}

// Helpers
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-NG", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Africa/Lagos",
  });
}

export function getSeoTitle(post: WPPost): string {
  return post.seo?.title || post.title;
}

export function getSeoDescription(post: WPPost): string {
  return post.seo?.metaDesc || post.excerpt?.replace(/<[^>]*>/g, "").slice(0, 160) || "";
}

export function getSeoImage(post: WPPost): string | undefined {
  return (
    post.seo?.opengraphImage?.sourceUrl ||
    post.featuredImage?.node?.sourceUrl
  );
}

export function getCanonicalUrl(post: WPPost): string {
  return post.seo?.canonical || `https://floora-x.vercel.app/blog/${post.slug}`;
}