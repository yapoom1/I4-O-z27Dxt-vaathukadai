import { ApolloClient, InMemoryCache, HttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_URL || process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || "https://i4-o-z27-dxt.vercel.app/graphql";
const tenantId = process.env.NEXT_PUBLIC_TENANT_ID || "6b1e8aed-ed2c-4d4f-8fd2-682488943f2a";

const httpLink = new HttpLink({
  uri: endpoint,
  headers: {
    'Content-Type': 'application/json',
    'X-Tenant-ID': tenantId,
    'x-tenant-id': tenantId,
  }
});

const authLink = setContext((_, { headers }) => {
  // Get the authentication token from local storage if it exists
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const currentTenant = process.env.NEXT_PUBLIC_TENANT_ID || tenantId;
  
  // Return the headers to the context so httpLink can read them
  return {
    headers: {
      ...headers,
      'Content-Type': 'application/json',
      'X-Tenant-ID': currentTenant,
      'x-tenant-id': currentTenant,
      ...(token ? { authorization: `Bearer ${token}`, Authorization: `Bearer ${token}` } : {}),
    }
  };
});

export const client = new ApolloClient({
  link: from([authLink, httpLink]),
  cache: new InMemoryCache(),
});
