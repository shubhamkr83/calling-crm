# Fix for 404 Error on Opportunities API

## Problem

The API request to `http://localhost:3045/api/opportunities` is returning a 404 Not Found error.

## Root Cause

In the `next.config.mjs` file, there is a `basePath` configuration set to `/supply`:

```javascript
const nextConfig = {
  basePath: '/supply',
  // other configurations...
};
```

This means all routes, including API routes, must include this base path. However, the request is being made to `http://localhost:3045/api/opportunities` without the `/supply` prefix.

## Solution

When making requests to the API, you need to include the base path. The correct URL should be:

```
http://localhost:3045/supply/api/opportunities
```

If you're making this request from a frontend component, you should update the fetch URL to include the base path. For example:

```javascript
// Incorrect
fetch('http://localhost:3045/api/opportunities')

// Correct
fetch('http://localhost:3045/supply/api/opportunities')
```

Alternatively, you can use Next.js's built-in utilities to handle this automatically:

```javascript
import { useRouter } from 'next/router'

const router = useRouter()
const apiUrl = `${window.location.origin}${router.basePath}/api/opportunities`
fetch(apiUrl)
```

Or for server components, you can use:

```javascript
import { headers } from 'next/headers'

const headersList = headers()
const host = headersList.get('host')
const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https'
const apiUrl = `${protocol}://${host}/supply/api/opportunities`
```

## Additional Notes

If you're using axios or another HTTP client library, make sure to configure the base URL to include the `/supply` prefix as well.