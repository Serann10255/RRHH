import { useState, useCallback } from 'react';
import { ApiResponse, safeFetch } from '@/core/utils/http-client';

export interface UseApiOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
  showErrorToast?: boolean;
}

export interface UseApiResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  execute: (url: string, options?: RequestInit) => Promise<ApiResponse<T>>;
  reset: () => void;
}

/**
 * Hook personalizado para manejar llamadas de API
 */
export function useApi<T = any>(options: UseApiOptions = {}): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (url: string, requestOptions: RequestInit = {}): Promise<ApiResponse<T>> => {
    setLoading(true);
    setError(null);

    try {
      const response = await safeFetch<T>(url, requestOptions);

      if (response.success) {
        setData(response.data || null);
        options.onSuccess?.(response.data);
      } else {
        const errorMessage = response.error?.message || 'Error desconocido';
        setError(errorMessage);
        options.onError?.(response.error);
      }

      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error de conexión';
      setError(errorMessage);
      options.onError?.(err);
      
      return {
        success: false,
        error: {
          message: errorMessage,
          status: 0,
          code: 'NETWORK_ERROR'
        },
        timestamp: new Date().toISOString()
      };
    } finally {
      setLoading(false);
    }
  }, [options.onSuccess, options.onError]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    reset
  };
}

/**
 * Hook específico para operaciones CRUD
 */
export function useCrudApi<T = any>(baseUrl: string) {
  const {
    data: items,
    loading: loadingItems,
    error: errorItems,
    execute,
    reset
  } = useApi<T[]>();

  const {
    loading: loadingMutation,
    error: errorMutation,
    execute: executeMutation
  } = useApi();

  const fetchItems = useCallback(async () => {
    return execute(baseUrl, { method: 'GET' });
  }, [baseUrl, execute]);

  const createItem = useCallback(async (item: Partial<T>) => {
    return executeMutation(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item)
    });
  }, [baseUrl, executeMutation]);

  const updateItem = useCallback(async (id: string | number, item: Partial<T>) => {
    return executeMutation(`${baseUrl}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item)
    });
  }, [baseUrl, executeMutation]);

  const deleteItem = useCallback(async (id: string | number) => {
    return executeMutation(`${baseUrl}/${id}`, {
      method: 'DELETE'
    });
  }, [baseUrl, executeMutation]);

  return {
    // Data
    items,
    
    // Loading states
    loadingItems,
    loadingMutation,
    loading: loadingItems || loadingMutation,
    
    // Error states
    errorItems,
    errorMutation,
    error: errorItems || errorMutation,
    
    // Actions
    fetchItems,
    createItem,
    updateItem,
    deleteItem,
    reset
  };
}