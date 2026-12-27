
import { env } from "../config/env.js";
import AppError from "../utils/appError.js";

const getGatewayUrl = () =>
  env.SSLCOMMERZ_IS_LIVE
    ? "https://securepay.sslcommerz.com/gwprocess/v4/api.php"
    : "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";

const getValidationUrl = () =>
  env.SSLCOMMERZ_IS_LIVE
    ? "https://securepay.sslcommerz.com/validator/api/validationserverAPI.php"
    : "https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php";

const getTransactionQueryUrl = () =>
  env.SSLCOMMERZ_IS_LIVE
    ? "https://securepay.sslcommerz.com/validator/api/merchantTransIDvalidationAPI.php"
    : "https://sandbox.sslcommerz.com/validator/api/merchantTransIDvalidationAPI.php";

type PaymentSessionData = {
  transactionId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  district: string;
};

export type SSLCommerzTransactionQuery = {
  APIConnect?: string;
  status: string;
  tran_id: string;
  amount: string;
  currency: string;
  val_id?: string;
  risk_level?: string;
};

export const createSSLCommerzSession = async (
  data: PaymentSessionData
) => {
  if (!env.SSLCOMMERZ_STORE_ID || !env.SSLCOMMERZ_STORE_PASSWORD) {
    throw new AppError("SSLCommerz credentials are not configured.", 500);
  }

  const serverUrl = env.BETTER_AUTH_URL;

  const formData = new URLSearchParams({
    store_id: env.SSLCOMMERZ_STORE_ID,
    store_passwd: env.SSLCOMMERZ_STORE_PASSWORD,
    total_amount: data.amount.toFixed(2),
    currency: "BDT",
    tran_id: data.transactionId,
    success_url: `${serverUrl}/api/payments/success`,
    fail_url: `${serverUrl}/api/payments/fail`,
    cancel_url: `${serverUrl}/api/payments/cancel`,
    ipn_url: `${serverUrl}/api/payments/ipn`,
    cus_name: data.customerName,
    cus_email: data.customerEmail,
    cus_add1: data.address,
    cus_city: data.district,
    cus_country: "Bangladesh",
    cus_phone: data.customerPhone,
    shipping_method: "NO",
    product_name: "Bechedaw Marketplace Order",
    product_category: "Marketplace",
    product_profile: "general",
  });

  const response = await fetch(getGatewayUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData,
  });

  if (!response.ok) {
    throw new AppError("Unable to connect to SSLCommerz.", 502);
  }

  const result = await response.json();

  if (!result.status || !result.GatewayPageURL) {
    throw new AppError(
      result.failedreason || "Unable to create payment session.",
      502
    );
  }

  return result.GatewayPageURL as string;
};

export const validateSSLCommerzPayment = async (validationId: string) => {
  if (!env.SSLCOMMERZ_STORE_ID || !env.SSLCOMMERZ_STORE_PASSWORD) {
    throw new AppError("SSLCommerz credentials are not configured.", 500);
  }

  const params = new URLSearchParams({
    val_id: validationId,
    store_id: env.SSLCOMMERZ_STORE_ID,
    store_passwd: env.SSLCOMMERZ_STORE_PASSWORD,
    format: "json",
  });

  const response = await fetch(`${getValidationUrl()}?${params.toString()}`);

  if (!response.ok) {
    throw new AppError("Payment validation request failed.", 502);
  }

  return response.json() as Promise<{
    status: string;
    tran_id: string;
    amount: string;
    currency: string;
    risk_level?: string;
  }>;
};

export const querySSLCommerzTransaction = async (
  transactionId: string
): Promise<SSLCommerzTransactionQuery> => {
  if (!env.SSLCOMMERZ_STORE_ID || !env.SSLCOMMERZ_STORE_PASSWORD) {
    throw new AppError("SSLCommerz credentials are not configured.", 500);
  }

  const params = new URLSearchParams({
    tran_id: transactionId,
    store_id: env.SSLCOMMERZ_STORE_ID,
    store_passwd: env.SSLCOMMERZ_STORE_PASSWORD,
    format: "json",
  });

  const response = await fetch(
    `${getTransactionQueryUrl()}?${params.toString()}`
  );

  if (!response.ok) {
    throw new AppError("Unable to query SSLCommerz transaction.", 502);
  }

  const result: unknown = await response.json();

  if (
    typeof result !== "object" ||
    result === null ||
    !("status" in result) ||
    !("tran_id" in result) ||
    !("amount" in result) ||
    !("currency" in result)
  ) {
    throw new AppError("Invalid SSLCommerz transaction response.", 502);
  }

  const transaction = result as SSLCommerzTransactionQuery;

  if (
    typeof transaction.status !== "string" ||
    typeof transaction.tran_id !== "string" ||
    typeof transaction.amount !== "string" ||
    typeof transaction.currency !== "string"
  ) {
    throw new AppError("Invalid SSLCommerz transaction response.", 502);
  }

  if (
    transaction.APIConnect &&
    transaction.APIConnect !== "DONE"
  ) {
    throw new AppError("SSLCommerz transaction query was not authenticated.", 502);
  }

  return transaction;
};
