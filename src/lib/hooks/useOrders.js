"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  applyVoucher,
  calculateCheckout,
  checkDiscount,
  getVouchers,
  placeOrder,
} from "@/lib/api/checkout";
import {
  cancelOrder,
  getCustomerOrders,
  getOrderStatus,
  trackOrder,
} from "@/lib/api/orders";
import { getOrderChat, sendOrderChat } from "@/lib/api/chat";

export function useVouchers() {
  return useQuery({
    queryKey: ["vouchers"],
    queryFn: getVouchers,
    staleTime: 1000 * 60 * 5,
  });
}

export function useApplyVoucher() {
  return useMutation({
    mutationFn: applyVoucher,
  });
}

export function useCheckDiscount() {
  return useMutation({
    mutationFn: checkDiscount,
  });
}

export function useCalculateCheckout() {
  return useMutation({
    mutationFn: calculateCheckout,
  });
}

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: placeOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useCustomerOrders(
  customerId,
  { status, enabled = true, refetchInterval = false } = {}
) {
  return useQuery({
    queryKey: ["orders", customerId, status ?? "all"],
    queryFn: () => getCustomerOrders(customerId, status),
    enabled: Boolean(enabled && customerId),
    refetchInterval,
    staleTime: 1000 * 15,
  });
}

export function useTrackOrder(
  orderNumber,
  { enabled = true, refetchInterval = 10000 } = {}
) {
  return useQuery({
    queryKey: ["order-track", orderNumber],
    queryFn: () => trackOrder(orderNumber),
    enabled: Boolean(enabled && orderNumber),
    refetchInterval,
    staleTime: 1000 * 5,
  });
}

export function useOrderStatus(
  orderId,
  { enabled = true, refetchInterval = 10000 } = {}
) {
  return useQuery({
    queryKey: ["order-status", orderId],
    queryFn: () => getOrderStatus(orderId),
    enabled: Boolean(enabled && orderId),
    refetchInterval,
    staleTime: 1000 * 5,
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["order-track"] });
      queryClient.invalidateQueries({ queryKey: ["order-status"] });
    },
  });
}

export function useOrderChat(
  { customerId, restaurantId, conversationId } = {},
  { enabled = true, refetchInterval = 5000 } = {}
) {
  return useQuery({
    queryKey: ["order-chat", customerId, restaurantId],
    queryFn: () => getOrderChat({ customerId, restaurantId, conversationId }),
    enabled: Boolean(enabled && customerId && restaurantId),
    refetchInterval,
  });
}

export function useSendOrderChat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendOrderChat,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["order-chat", variables?.customer_id, variables?.restaurant_id],
      });
    },
  });
}
