import React, { useState } from 'react';
import {
  Webhook, Copy, CheckCircle, Send, AlertCircle, Clock,
  ExternalLink, ChevronDown, ChevronUp
} from 'lucide-react';
import { useOrders } from '../../contexts/OrderContext';
import { useToast } from '../../contexts/ToastContext';
import { WebhookStore } from '../../lib/datastore';

export default function WebhookConfig() {
  const { processWarriorPlusWebhook } = useOrders();
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);
  const [webhookEvents, setWebhookEvents] = useState(WebhookStore.getAll());

  // Simulated webhook form
  const [wpAction, setWpAction] = useState('sale');
  const [wpBuyerEmail, setWpBuyerEmail] = useState('newbuyer@example.com');
  const [wpSaleAmount, setWpSaleAmount] = useState('37.00');
  const [wpSaleId, setWpSaleId] = useState(`WP-SALE-${Date.now().toString(36).toUpperCase()}`);
  const [wpItemNumber, setWpItemNumber] = useState('wp-abc123');
  const [wpSecurityKey, setWpSecurityKey] = useState('sk_test_digivault_demo');

  const webhookUrl = `${window.location.origin}/api/webhooks/warriorplus`;

  const handleCopy = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    addToast({ type: 'success', title: 'Copied!', message: 'Webhook URL copied to clipboard.' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestWebhook = () => {
    const payload: Record<string, string> = {
      WP_ACTION: wpAction,
      WP_BUYER_EMAIL: wpBuyerEmail,
      WP_SALE_AMOUNT: wpSaleAmount,
      WP_SALEID: wpSaleId,
      WP_ITEM_NUMBER: wpItemNumber,
      WP_SECURITYKEY: wpSecurityKey,
      WP_PAYMENT_STATUS: 'Completed',
    };

    const result = processWarriorPlusWebhook(payload);
    setTestResult(result);
    setWebhookEvents(WebhookStore.getAll());

    if (result.success) {
      addToast({ type: 'success', title: 'Webhook Processed', message: result.message });
    } else {
      addToast({ type: 'error', title: 'Webhook Failed', message: result.message });
    }

    // Generate a new sale ID for the next test
    setWpSaleId(`WP-SALE-${Date.now().toString(36).toUpperCase()}`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white">WarriorPlus Webhook Configuration</h2>
        <p className="text-sm text-slate-400 mt-1">Configure your IPN endpoint for automated order processing</p>
      </div>

      {/* Webhook URL */}
      <div className="bg-white/[0.03] border border-emerald-500/20 rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Webhook className="w-5 h-5 text-emerald-400" />
          Your IPN Notification URL
        </h3>
        <div className="flex items-center gap-3">
          <div className="flex-1 px-4 py-3 bg-navy-950 border border-white/10 rounded-xl font-mono text-sm text-emerald-400 truncate">
            {webhookUrl}
          </div>
          <button
            onClick={handleCopy}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Setup Instructions */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
        <button
          onClick={() => setShowInstructions(!showInstructions)}
          className="w-full px-6 py-4 flex items-center justify-between text-left"
        >
          <h3 className="text-white font-semibold flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-blue-400" />
            WarriorPlus Setup Instructions
          </h3>
          {showInstructions ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>

        {showInstructions && (
          <div className="px-6 pb-6 space-y-4">
            <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl">
              <ol className="space-y-3 text-sm text-slate-300">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs flex items-center justify-center font-bold">1</span>
                  <span>Log in to <strong className="text-white">WarriorPlus</strong> and go to <strong className="text-white">Vendor → Products</strong></span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs flex items-center justify-center font-bold">2</span>
                  <span>Click on the product you want to integrate</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs flex items-center justify-center font-bold">3</span>
                  <span>Scroll to <strong className="text-white">Integrations & Tracking</strong> section</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs flex items-center justify-center font-bold">4</span>
                  <span>Find <strong className="text-white">Custom Integration (advanced)</strong></span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs flex items-center justify-center font-bold">5</span>
                  <span>Paste the <strong className="text-emerald-400">Notification URL</strong> above into the field</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-xs flex items-center justify-center font-bold">6</span>
                  <span><strong className="text-white">Activate</strong> the integration and use <strong className="text-white">"Send Test"</strong> to verify</span>
                </li>
              </ol>
            </div>

            <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
              <h4 className="text-amber-400 text-sm font-semibold mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                IPN Variables Received
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  'WP_ACTION', 'WP_SALEID', 'WP_BUYER_EMAIL', 'WP_SALE_AMOUNT',
                  'WP_PAYMENT_STATUS', 'WP_SECURITYKEY', 'WP_ITEM_NUMBER'
                ].map((v) => (
                  <code key={v} className="px-2 py-1 bg-navy-950 rounded text-amber-300 font-mono">{v}</code>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Webhook Simulator */}
      <div className="bg-white/[0.03] border border-orange-500/20 rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-6 flex items-center gap-2">
          <Send className="w-5 h-5 text-orange-400" />
          Webhook Simulator
        </h3>
        <p className="text-sm text-slate-400 mb-6">
          Test your webhook integration by simulating an incoming WarriorPlus IPN POST request.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">WP_ACTION</label>
            <select
              value={wpAction}
              onChange={(e) => setWpAction(e.target.value)}
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            >
              <option value="sale" className="bg-navy-900">sale</option>
              <option value="refund" className="bg-navy-900">refund</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">WP_BUYER_EMAIL</label>
            <input
              type="email"
              value={wpBuyerEmail}
              onChange={(e) => setWpBuyerEmail(e.target.value)}
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">WP_SALE_AMOUNT</label>
            <input
              type="text"
              value={wpSaleAmount}
              onChange={(e) => setWpSaleAmount(e.target.value)}
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">WP_ITEM_NUMBER</label>
            <input
              type="text"
              value={wpItemNumber}
              onChange={(e) => setWpItemNumber(e.target.value)}
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            />
          </div>
        </div>

        <button
          onClick={handleTestWebhook}
          className="flex items-center gap-2 px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-orange-600/20"
        >
          <Send className="w-4 h-4" />
          Simulate Webhook POST
        </button>

        {testResult && (
          <div className={`mt-4 p-4 rounded-xl border ${
            testResult.success
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            <div className="flex items-start gap-2">
              {testResult.success ? <CheckCircle className="w-4 h-4 mt-0.5" /> : <AlertCircle className="w-4 h-4 mt-0.5" />}
              <p className="text-sm">{testResult.message}</p>
            </div>
          </div>
        )}
      </div>

      {/* Webhook Event Log */}
      <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            Webhook Event Log
          </h3>
          <span className="text-xs text-slate-500">{webhookEvents.length} events</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Action</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Message</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {webhookEvents.map((event) => (
                <tr key={event.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-3">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-semibold uppercase ${
                      event.status === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {event.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm text-slate-300 font-mono">{event.action}</td>
                  <td className="px-6 py-3 text-sm text-slate-400 max-w-xs truncate">{event.message}</td>
                  <td className="px-6 py-3 text-xs text-slate-500">
                    {new Date(event.processedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {webhookEvents.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500 text-sm">
                    No webhook events yet. Use the simulator above to test.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
