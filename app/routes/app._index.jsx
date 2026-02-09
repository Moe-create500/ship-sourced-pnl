import { useEffect } from "react";
import { useFetcher } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);

  return null;
};

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const color = ["Red", "Orange", "Yellow", "Green"][
    Math.floor(Math.random() * 4)
  ];
  const response = await admin.graphql(
    `#graphql
      mutation populateProduct($product: ProductCreateInput!) {
        productCreate(product: $product) {
          product {
            id
            title
            handle
            status
            variants(first: 10) {
              edges {
                node {
                  id
                  price
                  barcode
                  createdAt
                }
              }
            }
          }
        }
      }`,
    {
      variables: {
        product: {
          title: `${color} Snowboard`,
        },
      },
    },
  );
  const responseJson = await response.json();
  const product = responseJson.data.productCreate.product;
  const variantId = product.variants.edges[0].node.id;
  const variantResponse = await admin.graphql(
    `#graphql
    mutation shopifyReactRouterTemplateUpdateVariant($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
      productVariantsBulkUpdate(productId: $productId, variants: $variants) {
        productVariants {
          id
          price
          barcode
          createdAt
        }
      }
    }`,
    {
      variables: {
        productId: product.id,
        variants: [{ id: variantId, price: "100.00" }],
      },
    },
  );
  const variantResponseJson = await variantResponse.json();

  return {
    product: responseJson.data.productCreate.product,
    variant: variantResponseJson.data.productVariantsBulkUpdate.productVariants,
  };
};

export default function Index() {
  const fetcher = useFetcher();
  const shopify = useAppBridge();

  return (
    <div style={{ padding: 24, background: '#fafafa' }}>
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        <h1 style={{ margin: 0, fontSize: 24, color: '#111827', fontWeight: 600 }}>ShipSourced PNL</h1>
        <p style={{ marginTop: 6, marginBottom: 18, color: '#6b7280', fontSize: 14, fontWeight: 500 }}>Daily Performance Overview</p>

        {/* Section: Data Sources (UI-only) */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 18, alignItems: 'stretch' }}>
          <div style={{ flex: 1, background: '#ffffff', padding: 12, borderRadius: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ color: '#111827', fontWeight: 600 }}>Facebook Ads</div>
              <div style={{ background: '#ffffff', color: '#b91c1c', fontSize: 12, padding: '4px 8px', borderRadius: 999 }}>Not Connected</div>
            </div>
            <div style={{ marginTop: 6, color: '#6b7280', fontSize: 13 }}>Connect to enable Facebook Ad Spend & ROAS</div>
          </div>

          <div style={{ flex: 1, background: '#ffffff', padding: 12, borderRadius: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ color: '#111827', fontWeight: 600 }}>Google Ads</div>
              <div style={{ background: '#ffffff', color: '#b91c1c', fontSize: 12, padding: '4px 8px', borderRadius: 999 }}>Not Connected</div>
            </div>
            <div style={{ marginTop: 6, color: '#6b7280', fontSize: 13 }}>Connect to enable Google Ad Spend & ROAS</div>
          </div>

          <div style={{ flex: 1, background: '#ffffff', padding: 12, borderRadius: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ color: '#111827', fontWeight: 600 }}>COGS</div>
              <div style={{ background: '#ffffff', color: '#b91c1c', fontSize: 12, padding: '4px 8px', borderRadius: 999 }}>Not Configured</div>
            </div>
            <div style={{ marginTop: 6, color: '#6b7280', fontSize: 13 }}>Define pricing structure to calculate profit</div>
          </div>
        </div>

        {/* Section: Display options (UI-only) */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
          <div style={{ background: '#ffffff', padding: 10, borderRadius: 8, display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ color: '#6b7280', fontSize: 14, fontWeight: 500 }}>Display Options</div>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#111827', fontSize: 13 }}>
              <input type="checkbox" />
              <span style={{ fontSize: 12, color: '#6b7280' }}>Show Chargebacks</span>
            </label>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#111827', fontSize: 13 }}>
              <input type="checkbox" defaultChecked />
              <span style={{ fontSize: 12, color: '#6b7280' }}>Show Chargeflow</span>
            </label>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#111827', fontSize: 13 }}>
              <input type="checkbox" />
              <span style={{ fontSize: 12, color: '#6b7280' }}>Show ROAS</span>
            </label>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', color: '#111827', fontSize: 13 }}>
              <input type="checkbox" defaultChecked />
              <span style={{ fontSize: 12, color: '#6b7280' }}>Show Subscriptions</span>
            </label>
          </div>
        </div>

        {/* Section: PNL Table (read-only UI) */}
        <div style={{ width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '6px 12px', fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial' }}>
            <thead>
              <tr>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'left' }}>Date</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'right' }}>Facebook Ad Spend</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'right' }}>Google Ad Spend</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'right' }}>Sales</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'right' }}>Product Cost</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'right' }}>Shipping Cost</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'right' }}>Shopify Fee</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'right' }}>Chargeback</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'right' }}>Chargeflow</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, letterSpacing: 0.8, textAlign: 'right' }}>Shopify Subscriptions</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 600, textAlign: 'right' }}>Profit</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, textAlign: 'right' }}>Margin (%)</th>
                <th style={{ padding: '6px 12px', textTransform: 'uppercase', fontSize: 12, color: '#6b7280', fontWeight: 500, textAlign: 'right' }}>ROAS</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan={13} style={{ padding: '8px 12px 2px 12px', color: '#6b7280', fontSize: 15, fontWeight: 500 }}>February 2026</td>
              </tr>

              {/* Row: fully populated example */}
              <tr>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                      <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Date</div>
                      <div style={{ marginTop: 6, color: '#111827', fontSize: 14 }}>{'Feb 5'}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Ad Spend</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14, fontWeight: 500 }}>{(1250).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Ad Spend</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14, fontWeight: 500 }}>{(900).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Sales</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontWeight: 600, fontSize: 14 }}>{(18500).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Cost</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(7400).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Cost</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(1200).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Fee</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(555).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Charge</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(0).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Chargeflow</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(12).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Subs</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(49).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Profit</div>
                    <div style={{ marginTop: 6, textAlign: 'right', fontWeight: 600, fontSize: 16, color: '#15803d' }}>{(7134).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Margin</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#6b7280', fontSize: 13 }}>{'38.6%'}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>ROAS</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#6b7280', fontSize: 13 }}>{'8.6'}</div>
                  </div>
                </td>
              </tr>

              {/* Row: example where external data is not connected -> show placeholders */}
              <tr>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Date</div>
                    <div style={{ marginTop: 6, color: '#111827', fontSize: 14 }}>Feb 6</div>
                  </div>
                </td>
                {/* Ads not connected -> placeholders */}
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Ad Spend</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#6b7280', fontSize: 13 }}>—</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Ad Spend</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#6b7280', fontSize: 13 }}>—</div>
                  </div>
                </td>
                {/* Sales available */}
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Sales</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontWeight: 600, fontSize: 14 }}>{(12200).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                {/* Costs present */}
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Cost</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(4900).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Cost</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(820).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Fee</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(366).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Charge</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(50).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Chargeflow</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(8).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Subs</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(49).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                {/* Profit requires COGS configured -> show placeholder text */}
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Profit</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#6b7280', fontSize: 13 }}>Requires COGS configuration</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Margin</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#6b7280', fontSize: 13 }}>—</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>ROAS</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#6b7280', fontSize: 13 }}>—</div>
                  </div>
                </td>
              </tr>

              <tr style={{ height: 12 }} />

              <tr>
                <td colSpan={13} style={{ padding: '8px 12px 2px 12px', color: '#6b7280', fontSize: 15, fontWeight: 500 }}>March 2026</td>
              </tr>

              <tr>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Date</div>
                    <div style={{ marginTop: 6, color: '#111827', fontSize: 14 }}>Mar 1</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Ad Spend</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14, fontWeight: 500 }}>{(1500).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Ad Spend</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14, fontWeight: 500 }}>{(1100).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Sales</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontWeight: 600, fontSize: 14 }}>{(9000).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Cost</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(5200).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Cost</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(900).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Fee</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(270).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Charge</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(0).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Chargeflow</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(5).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase' }}>Subs</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#111827', fontSize: 14 }}>{(49).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Profit</div>
                    <div style={{ marginTop: 6, textAlign: 'right', fontWeight: 600, fontSize: 16, color: '#b91c1c' }}>{(-524).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Margin</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#6b7280', fontSize: 13 }}>{'-0.3%'}</div>
                  </div>
                </td>
                <td style={{ padding: 0 }}>
                  <div style={{ background: '#ffffff', padding: '10px 12px', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>ROAS</div>
                    <div style={{ marginTop: 6, textAlign: 'right', color: '#6b7280', fontSize: 13 }}>{'3.8'}</div>
                  </div>
                </td>
              </tr>

            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
