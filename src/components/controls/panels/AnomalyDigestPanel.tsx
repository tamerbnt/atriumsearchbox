import React, { useMemo, useState } from 'react';
import { Bell, Eye, Moon, Send, CheckCircle2 } from 'lucide-react';
import type {
  AnomalyChannel,
  AnomalyRuleConfig,
  ControlsStoreState,
  SupportedLang,
} from '../types';
import {
  evaluateWave2Anomalies,
  isDigestQuietNow,
  type LiveAnomalyMetricsInput,
} from '../controlsEngine';
import {
  ControlsBadge,
  ControlsBanner,
  ControlsBtn,
  ControlsCard,
  ControlsModal,
  ControlsStat,
  tr,
} from '../controlsPrimitives';

interface Props {
  lang: SupportedLang;
  state: ControlsStoreState;
  liveMetrics: LiveAnomalyMetricsInput;
  readOnly: boolean;
  onUpdate: (updater: (prev: ControlsStoreState) => ControlsStoreState) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const AnomalyDigestPanel: React.FC<Props> = ({
  lang,
  state,
  liveMetrics,
  readOnly,
  onUpdate,
  onNotify,
}) => {
  const [digestPreviewOpen, setDigestPreviewOpen] = useState(false);

  const firedAlerts = useMemo(
    () => evaluateWave2Anomalies(state.anomalyRules, liveMetrics, lang),
    [state.anomalyRules, liveMetrics, lang]
  );
  const quietNow = useMemo(
    () => isDigestQuietNow(state.digestSettings),
    [state.digestSettings]
  );
  const enabledRulesCount = state.anomalyRules.filter((r) => r.enabled).length;

  const updateRule = (id: string, patch: Partial<AnomalyRuleConfig>) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      anomalyRules: prev.anomalyRules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const toggleChannel = (rule: AnomalyRuleConfig, ch: AnomalyChannel) => {
    if (readOnly) return;
    const exists = rule.channels.includes(ch);
    const next = exists ? rule.channels.filter((c) => c !== ch) : [...rule.channels, ch];
    updateRule(rule.id, { channels: next.length > 0 ? next : ['in_app'] });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ControlsStat
          label={tr(lang, 'Active Rules', 'Règles actives', 'قواعد مفعّلة')}
          value={`${enabledRulesCount}/${state.anomalyRules.length}`}
          hint={tr(lang, 'Replaces 3 hardcoded defaults', 'Remplace les 3 règles fixes', 'توسعة القواعد الثابتة الثلاث')}
        />
        <ControlsStat
          label={tr(lang, 'Live Alerts Fired', 'Alertes actives', 'تنبيهات حالية')}
          value={String(firedAlerts.length)}
          tone={firedAlerts.some((a) => a.severity === 'critical') ? 'bad' : firedAlerts.length > 0 ? 'warn' : 'ok'}
        />
        <ControlsStat
          label={tr(lang, 'Daily Digest Cap', 'Limite quotidienne', 'الحد اليومي للملخص')}
          value={`${state.digestSettings.maxDailyDigests}/d`}
          hint={`${tr(lang, 'Scheduled', 'Heure', 'الموعد')} ${state.digestSettings.digestHourLocal}`}
        />
        <ControlsStat
          label={tr(lang, 'Quiet Hours Status', 'Heures calmes', 'ساعات الهدوء')}
          value={quietNow ? tr(lang, 'Quiet', 'Actif', 'هادئ') : tr(lang, 'Open', 'Ouvert', 'متاح')}
          tone={quietNow ? 'neutral' : 'ok'}
          hint={`${state.digestSettings.quietHoursStart}–${state.digestSettings.quietHoursEnd}`}
        />
      </div>

      {/* Live Triggered Alerts */}
      {firedAlerts.length > 0 ? (
        <ControlsCard
          title={tr(lang, 'Triggered Right Now (Live Workspace Data)', 'Alertes déclenchées (données réelles)', 'التنبيهات النشطة الآن')}
          action={
            <ControlsBtn variant="primary" onClick={() => setDigestPreviewOpen(true)}>
              <Eye size={14} />
              {tr(lang, 'Preview Daily Digest', 'Aperçu digest quotidien', 'معاينة الملخص اليومي')}
            </ControlsBtn>
          }
        >
          <div className="space-y-2">
            {firedAlerts.map((al) => (
              <div
                key={al.ruleCode}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2.5 text-[12.5px]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ControlsBadge tone={al.severity === 'critical' ? 'bad' : 'warn'}>
                    {al.severity.toUpperCase()}
                  </ControlsBadge>
                  <span className="font-medium text-[var(--ink)]">{al.title}</span>
                </div>
                <span className="text-[12px] text-[var(--ink2)] tabular-nums" dir="ltr">
                  {al.formattedValue} ({al.thresholdText})
                </span>
              </div>
            ))}
          </div>
        </ControlsCard>
      ) : (
        <ControlsBanner tone="ok" title={tr(lang, 'All clear', 'Tout est conforme', 'كل المؤشرات سليمة')}>
          {tr(
            lang,
            'No anomaly threshold is currently breached in your live workspace metrics.',
            'Aucun seuil d’anomalie n’est dépassé actuellement.',
            'لا يوجد أي تجاوز للعتبات في بياناتك الحالية.'
          )}
        </ControlsBanner>
      )}

      {/* Configurable Rules Table */}
      <ControlsCard
        title={tr(lang, 'Configurable Anomaly Thresholds', 'Seuils d’alerte configurables', 'عتبات التنبيه القابلة للتخصيص')}
        subtitle={tr(
          lang,
          'Push exceptions straight to the owner instead of hoping they open dashboards daily.',
          'Envoie les anomalies au dirigeant au lieu d’attendre qu’il ouvre le tableau de bord.',
          'يرسل الاستثناءات للمالك تلقائيًا دون الحاجة لفتح لوحة التحكم يوميًا.'
        )}
        action={
          <ControlsBtn onClick={() => setDigestPreviewOpen(true)}>
            <Bell size={14} />
            {tr(lang, 'Preview Digest', 'Aperçu', 'معاينة')}
          </ControlsBtn>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px] border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--bd)] text-[var(--ink2)] text-left rtl:text-right">
                <th className="py-2 pr-2 font-medium">{tr(lang, 'On', 'Act.', 'تفعيل')}</th>
                <th className="py-2 px-2 font-medium">{tr(lang, 'Rule', 'Règle', 'القاعدة')}</th>
                <th className="py-2 px-2 font-medium">{tr(lang, 'Threshold', 'Seuil', 'العتبة')}</th>
                <th className="py-2 px-2 font-medium">{tr(lang, 'Severity', 'Gravité', 'الأهمية')}</th>
                <th className="py-2 pl-2 font-medium">{tr(lang, 'Channels', 'Canaux', 'القنوات')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {state.anomalyRules.map((rule) => (
                <tr key={rule.id} className={!rule.enabled ? 'opacity-60' : ''}>
                  <td className="py-2.5 pr-2">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={rule.enabled}
                      onChange={(e) => updateRule(rule.id, { enabled: e.target.checked })}
                    />
                  </td>
                  <td className="py-2.5 px-2 font-medium text-[var(--ink)]">
                    {tr(lang, rule.titleEn, rule.titleFr, rule.titleAr)}
                  </td>
                  <td className="py-2.5 px-2">
                    {rule.unit === 'flag' ? (
                      <span className="text-[var(--ink2)]">{tr(lang, 'When active', 'Si actif', 'عند التوقف')}</span>
                    ) : (
                      <div className="inline-flex items-center gap-1" dir="ltr">
                        <input
                          type="number"
                          min={0}
                          disabled={readOnly}
                          value={rule.threshold}
                          onChange={(e) =>
                            updateRule(rule.id, { threshold: Math.max(0, Number(e.target.value) || 0) })
                          }
                          className="w-20 rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2 py-1 tabular-nums text-[var(--ink)]"
                        />
                        <span className="text-[11px] text-[var(--ink2)]">{rule.unit}</span>
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-2">
                    <select
                      disabled={readOnly}
                      value={rule.severity}
                      onChange={(e) =>
                        updateRule(rule.id, { severity: e.target.value as AnomalyRuleConfig['severity'] })
                      }
                      className="rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2 py-1 text-[12px] text-[var(--ink)]"
                    >
                      <option value="info">Info</option>
                      <option value="warning">Warning</option>
                      <option value="critical">Critical</option>
                    </select>
                  </td>
                  <td className="py-2.5 pl-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(['in_app', 'email', 'whatsapp'] as AnomalyChannel[]).map((ch) => {
                        const active = rule.channels.includes(ch);
                        return (
                          <button
                            key={ch}
                            type="button"
                            disabled={readOnly}
                            onClick={() => toggleChannel(rule, ch)}
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                              active
                                ? 'bg-[var(--ink)] text-[var(--sf)] border-[var(--ink)]'
                                : 'bg-[var(--bg)] text-[var(--ink2)] border-[var(--bd)]'
                            }`}
                          >
                            {ch === 'in_app' ? 'In-App' : ch === 'email' ? 'Email' : 'WhatsApp'}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ControlsCard>

      {/* Quiet Hours & Delivery Settings */}
      <ControlsCard
        title={tr(lang, 'Quiet Hours & Digest Cap (Africa/Algiers)', 'Heures calmes & plafond de digest', 'ساعات الهدوء وحد الإرسال')}
        subtitle={tr(lang, 'Reuses Atrium ReminderEngine quiet-hours window to prevent alert fatigue.', 'Réutilise la fenêtre silencieuse Atrium pour éviter la fatigue d’alertes.', 'يعيد استخدام إعداد ساعات الهدوء في Atrium لتفادي إزعاج الإشعارات.')}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12.5px]">
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Digest Time', 'Heure d’envoi', 'وقت الملخص')}</span>
            <input
              type="time"
              disabled={readOnly}
              value={state.digestSettings.digestHourLocal}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  digestSettings: { ...p.digestSettings, digestHourLocal: e.target.value },
                }))
              }
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Quiet Start', 'Début calme', 'بداية الهدوء')}</span>
            <input
              type="time"
              disabled={readOnly}
              value={state.digestSettings.quietHoursStart}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  digestSettings: { ...p.digestSettings, quietHoursStart: e.target.value },
                }))
              }
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="block">
            <span className="text-[var(--ink2)] block mb-1">{tr(lang, 'Quiet End', 'Fin calme', 'نهاية الهدوء')}</span>
            <input
              type="time"
              disabled={readOnly}
              value={state.digestSettings.quietHoursEnd}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  digestSettings: { ...p.digestSettings, quietHoursEnd: e.target.value },
                }))
              }
              className="w-full rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-[var(--ink)]"
              dir="ltr"
            />
          </label>
          <label className="flex items-end pb-1.5 gap-2 cursor-pointer">
            <input
              type="checkbox"
              disabled={readOnly}
              checked={state.digestSettings.quietHoursEnabled}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  digestSettings: { ...p.digestSettings, quietHoursEnabled: e.target.checked },
                }))
              }
            />
            <span className="inline-flex items-center gap-1 text-[var(--ink)]">
              <Moon size={13} />
              {tr(lang, 'Quiet hours ON', 'Silence actif', 'الهدوء مفعّل')}
            </span>
          </label>
        </div>
      </ControlsCard>

      <ControlsModal
        open={digestPreviewOpen}
        onClose={() => setDigestPreviewOpen(false)}
        title={tr(lang, 'Owner Daily Exception Digest Preview', 'Aperçu du digest quotidien dirigeant', 'معاينة ملخص المالك اليومي')}
        subtitle={`${state.digestSettings.digestHourLocal} · ${state.digestSettings.timezone}`}
        size="md"
        footer={
          <>
            <ControlsBtn onClick={() => setDigestPreviewOpen(false)}>
              {tr(lang, 'Close', 'Fermer', 'إغلاق')}
            </ControlsBtn>
            <ControlsBtn
              variant="primary"
              disabled={readOnly}
              onClick={() => {
                setDigestPreviewOpen(false);
                onNotify(
                  tr(
                    lang,
                    'Digest queued for configured delivery channels (no external message sent in preview).',
                    'Digest mis en file d’attente selon les canaux configurés.',
                    'تم جدولة الملخص عبر القنوات المحددة.'
                  ),
                  'info'
                );
              }}
            >
              <Send size={13} />
              {tr(lang, 'Queue Test Digest', 'Tester l’envoi', 'إرسال تجريبي')}
            </ControlsBtn>
          </>
        }
      >
        <div className="space-y-3 text-[13px]">
          {firedAlerts.length === 0 ? (
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={16} />
              {tr(lang, 'Zero breaches — calm "All Clear" summary will be sent.', 'Aucune alerte — un résumé serein sera envoyé.', 'لا توجد مخالفات — سيرسل ملخص هادئ.')}
            </div>
          ) : (
            <ul className="space-y-2">
              {firedAlerts.map((a) => (
                <li
                  key={a.ruleCode}
                  className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 flex justify-between gap-2"
                >
                  <span className="font-medium text-[var(--ink)]">{a.title}</span>
                  <span className="tabular-nums text-[var(--ink2)]" dir="ltr">{a.formattedValue}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ControlsModal>
    </div>
  );
};
