import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, Headphones, Sparkles } from 'lucide-react';
import { Pagination, usePagination } from '../../components/common/Pagination';
import { useAuthStore, hasGoPlus, hasArtistPro } from '../../store/useAuthStore';
import { getErrorMessage } from '../../api/axiosClient';
import { musicApi, type ApiTransaction } from '../../api/musicApi';

type PlanCode = 'GO_PLUS_MONTHLY' | 'GO_PLUS_YEARLY' | 'ARTIST_PRO_MONTHLY' | 'ARTIST_PRO_YEARLY';

const PLAN_PRICES: Record<PlanCode, string> = {
  GO_PLUS_MONTHLY: '49.000 VND',
  GO_PLUS_YEARLY: '490.000 VND',
  ARTIST_PRO_MONTHLY: '99.000 VND',
  ARTIST_PRO_YEARLY: '990.000 VND',
};

export const SubscriptionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, login } = useAuthStore();
  const [showQrModal, setShowQrModal] = useState(false);
  const [goPlusCycle, setGoPlusCycle] = useState<'GO_PLUS_MONTHLY' | 'GO_PLUS_YEARLY'>('GO_PLUS_MONTHLY');
  const [proCycle, setProCycle] = useState<'ARTIST_PRO_MONTHLY' | 'ARTIST_PRO_YEARLY'>('ARTIST_PRO_MONTHLY');
  const [selectedPlan, setSelectedPlan] = useState<PlanCode>('ARTIST_PRO_MONTHLY');
  const [subInfo, setSubInfo] = useState<{
    role: string;
    subscriptionTier: string;
    isGoPlus?: boolean;
    isArtistPro?: boolean;
    subscriptionExpiresAt?: string;
    autoRenew: boolean;
    transactions: ApiTransaction[];
  } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadSub = () => {
    musicApi.getMySubscription().then(setSubInfo).catch(() => {});
  };

  useEffect(() => {
    loadSub();
  }, []);

  const isArtistPro = hasArtistPro(user) || subInfo?.subscriptionTier === 'ARTIST_PRO';
  const isGoPlus = hasGoPlus(user) || subInfo?.subscriptionTier === 'GO_PLUS';
  const subTxPager = usePagination(subInfo?.transactions || [], 6, subInfo?.transactions?.length);

  const openCheckout = (plan: PlanCode) => {
    setSelectedPlan(plan);
    setShowQrModal(true);
  };

  const handleConfirmPayment = async () => {
    setProcessing(true);
    try {
      const res = await musicApi.upgradeSubscription(selectedPlan, 'VIETQR');
      login(res.auth.token, {
        id: res.auth.id,
        username: res.auth.username,
        email: res.auth.email,
        role: res.auth.role,
        fullName: res.auth.fullName,
        avatarUrl: res.auth.avatarUrl,
        stageName: res.auth.stageName,
        subscriptionTier: res.auth.subscriptionTier,
      });
      setShowQrModal(false);
      setMessage(
        selectedPlan.startsWith('GO_PLUS')
          ? 'Thanh toán thành công! Quyền Sonora Go+ (Ad-free, Offline, Full Catalog, Hi-Res, DJ Deck) đã được kích hoạt.'
          : 'Thanh toán thành công! Toàn bộ quyền Artist Pro & Creator Studio đã được mở khóa.'
      );
      loadSub();
    } catch (err) {
      setMessage(getErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  const handleCancelAutoRenew = async () => {
    const res = await musicApi.cancelAutoRenew();
    setMessage(res.message);
    loadSub();
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-8 space-y-10 select-none">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="inline-flex items-center rounded-md px-3.5 py-1 text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
          Listener Go+ &amp; Artist Pro Plans
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[var(--ink)] tracking-tight">
          Nâng cấp trải nghiệm Sonora
        </h1>
        <p className="text-sm font-sans-ui text-[var(--ink-muted)] leading-relaxed">
          Chọn <strong className="text-[var(--ink)]">Go+</strong> dành cho thính giả Hi-Res &amp; DJ, hoặc{' '}
          <strong className="text-[var(--ink)]">Artist Pro</strong> để mở khóa toàn bộ hệ sinh thái phát hành &amp; kiếm tiền.
        </p>
      </div>

      {message && (
        <div className="max-w-4xl mx-auto rounded-lg p-4 border border-emerald-500/30 bg-emerald-500/15 text-emerald-400 text-sm font-medium flex flex-wrap items-center justify-between gap-4">
          <span>{message}</span>
          {isArtistPro ? (
            <button onClick={() => navigate('/studio/analytics')} className="streaming-btn px-4 py-2 text-xs cursor-pointer">
              Vào Artist Studio →
            </button>
          ) : (
            <button onClick={() => navigate('/library')} className="streaming-btn px-4 py-2 text-xs cursor-pointer">
              Mở Thư viện Go+ →
            </button>
          )}
        </div>
      )}

      {(isGoPlus || isArtistPro) && subInfo && (
        <div className="max-w-4xl mx-auto rounded-lg border border-emerald-500/30 bg-[var(--canvas-card)] p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5 text-sm font-sans-ui">
            <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Gói đang hoạt động: {subInfo.subscriptionTier}
            </span>
            <p className="text-[var(--ink-muted)] pt-0.5">
              Hạn sử dụng:{' '}
              <strong className="text-[var(--ink)] font-mono tabular-nums">
                {subInfo.subscriptionExpiresAt ? new Date(subInfo.subscriptionExpiresAt).toLocaleDateString('vi-VN') : 'Vĩnh viễn'}
              </strong>{' '}
              · Tự động gia hạn:{' '}
              <strong className={subInfo.autoRenew ? 'text-emerald-400' : 'text-[var(--ink-subtle)]'}>
                {subInfo.autoRenew ? 'Bật' : 'Đã hủy'}
              </strong>
            </p>
          </div>
          <div className="flex gap-2.5">
            {subInfo.autoRenew && (
              <button
                onClick={handleCancelAutoRenew}
                className="streaming-btn-secondary px-4 py-2 text-xs cursor-pointer"
              >
                Hủy gia hạn
              </button>
            )}
            {isArtistPro && (
              <button
                onClick={() => navigate('/studio/analytics')}
                className="streaming-btn px-4 py-2 text-xs cursor-pointer"
              >
                Mở Studio →
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tier 1: Free */}
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] p-6 sm:p-7 shadow-lg space-y-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div>
              <span className="inline-flex items-center rounded-md px-3 py-1 text-xs font-medium bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border border-[var(--border-hairline)]">
                Starter
              </span>
              <h3 className="font-display font-extrabold text-2xl text-[var(--ink)] mt-2.5">
                Sonora Free
              </h3>
              <p className="text-xs font-sans-ui text-[var(--ink-muted)] mt-1">
                Nghe nhạc &amp; Artist Free (60 phút upload)
              </p>
              <div className="mt-4 font-display text-3xl font-extrabold text-[var(--ink)]">
                Miễn phí
              </div>
            </div>
            <ul className="space-y-2.5 text-sm font-sans-ui text-[var(--ink-muted)]">
              <li className="text-[var(--ink)]">✓ Nghe nhạc chuẩn 128kbps &amp; lời .LRC</li>
              <li className="text-[var(--ink)]">✓ Đăng tải tối đa 60 phút nhạc (Artist Free)</li>
              <li className="text-[var(--ink)]">✓ Repost, Timed Comment &amp; Link Demo ẩn</li>
              <li className="text-[var(--ink)]">✓ Bật Free Download cho người nghe</li>
              <li className="text-[var(--ink-subtle)]">✕ Có banner quảng cáo &amp; giới hạn Catalog</li>
              <li className="text-[var(--ink-subtle)]">✕ Không nghe Offline / Hi-Res / DJ Deck</li>
            </ul>
          </div>
          <button
            disabled
            className="w-full py-3 rounded-md border border-[var(--border-hairline)] text-xs font-semibold text-[var(--ink-subtle)] bg-[var(--canvas-subtle)]"
          >
            {isGoPlus ? 'Gói cơ bản' : 'Gói hiện tại của bạn'}
          </button>
        </div>

        {/* Tier 2: Go+ Listener Premium */}
        <div className="rounded-lg border border-amber-500/35 bg-[var(--canvas-card)] p-6 sm:p-7 shadow-xl space-y-6 relative flex flex-col justify-between">
          <div className="absolute top-5 right-5 inline-flex items-center rounded-md px-3 py-1 text-[11px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
            Listener Premium
          </div>
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-extrabold text-2xl text-[var(--ink)] flex items-center gap-2 mt-1">
                <Headphones className="w-5 h-5 text-amber-400" />
                <span>Sonora Go+</span>
              </h3>
              <p className="text-xs font-sans-ui text-[var(--ink-muted)] mt-1">
                Trải nghiệm nghe đỉnh cao &amp; tích hợp DJ
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => setGoPlusCycle('GO_PLUS_MONTHLY')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-mono tabular-nums font-semibold border transition-all cursor-pointer ${
                    goPlusCycle === 'GO_PLUS_MONTHLY'
                      ? 'bg-amber-500 text-zinc-950 border-amber-400 shadow-sm'
                      : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)] hover:text-[var(--ink)]'
                  }`}
                >
                  49.000₫ / tháng
                </button>
                <button
                  onClick={() => setGoPlusCycle('GO_PLUS_YEARLY')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-mono tabular-nums font-semibold border transition-all cursor-pointer ${
                    goPlusCycle === 'GO_PLUS_YEARLY'
                      ? 'bg-amber-500 text-zinc-950 border-amber-400 shadow-sm'
                      : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)] hover:text-[var(--ink)]'
                  }`}
                >
                  490.000₫ / năm
                </button>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm font-sans-ui text-[var(--ink-muted)]">
              <li>
                <span className="text-amber-400 mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Ad-free:</strong> Không quảng cáo toàn trang
              </li>
              <li>
                <span className="text-amber-400 mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Offline Listening:</strong> Tải &amp; lưu nhạc nghe ngoại tuyến
              </li>
              <li>
                <span className="text-amber-400 mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Full Catalog:</strong> Truy cập 100% bài hát độc quyền Go+
              </li>
              <li>
                <span className="text-amber-400 mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">High Quality Audio:</strong> Chế độ Hi-Res 24-bit FLAC
              </li>
              <li>
                <span className="text-amber-400 mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">DJ Integration:</strong> DJ Deck Pitch/Tempo, Loop A-B &amp; xuất Rekordbox XML
              </li>
            </ul>
          </div>
          <button
            onClick={() => openCheckout(goPlusCycle)}
            className="w-full py-3 rounded-md bg-amber-500 hover:bg-amber-400 text-zinc-950 font-display font-semibold text-sm transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
          >
            {isGoPlus && !isArtistPro ? 'Gia hạn Go+ qua VietQR' : 'Kích hoạt Go+ qua VietQR'}
          </button>
        </div>

        {/* Tier 3: Artist Pro */}
        <div className="rounded-lg border border-[#FF5733]/40 bg-[var(--canvas-card)] p-6 sm:p-7 shadow-xl shadow-[#FF5733]/10 space-y-6 relative flex flex-col justify-between">
          <div className="absolute top-5 right-5 inline-flex items-center rounded-md px-3 py-1 text-[11px] font-medium bg-[#FF5733]/20 text-[#FF8566] border border-[#FF5733]/40">
            Creator All-in-One
          </div>
          <div className="space-y-5">
            <div>
              <h3 className="font-display font-extrabold text-2xl text-[var(--ink)] flex items-center gap-2 mt-1">
                <Sparkles className="w-5 h-5 text-[#FF6B4A]" />
                <span>Artist Pro</span>
              </h3>
              <p className="text-xs font-sans-ui text-[var(--ink-muted)] mt-1">
                Gồm mọi quyền Go+ &amp; toàn bộ công cụ Nghệ sĩ
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => setProCycle('ARTIST_PRO_MONTHLY')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-mono tabular-nums font-semibold border transition-all cursor-pointer ${
                    proCycle === 'ARTIST_PRO_MONTHLY'
                      ? 'bg-[#FF5733] text-white border-[#FF6B4A] shadow-sm shadow-[#FF5733]/30'
                      : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)] hover:text-[var(--ink)]'
                  }`}
                >
                  99.000₫ / tháng
                </button>
                <button
                  onClick={() => setProCycle('ARTIST_PRO_YEARLY')}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-mono tabular-nums font-semibold border transition-all cursor-pointer ${
                    proCycle === 'ARTIST_PRO_YEARLY'
                      ? 'bg-[#FF5733] text-white border-[#FF6B4A] shadow-sm shadow-[#FF5733]/30'
                      : 'bg-[var(--canvas-subtle)] text-[var(--ink-muted)] border-[var(--border-hairline)] hover:text-[var(--ink)]'
                  }`}
                >
                  990.000₫ / năm
                </button>
              </div>
            </div>
            <ul className="space-y-2 text-[13px] font-sans-ui text-[var(--ink-muted)]">
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Unlimited Uploads:</strong> Upload không giới hạn + Album/EP
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Advanced Insights:</strong> Doanh thu &amp; hiệu suất chuyên sâu
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Track Promotion:</strong> Đẩy bài nổi bật trên Discovery
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Unlimited Monetization:</strong> Kiếm tiền không giới hạn bài
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Music Distribution:</strong> Phát hành Spotify, Apple Music, TikTok
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">AI Mastering:</strong> Tối ưu âm thanh DSP chuyên nghiệp
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Split Pay:</strong> Chia tỷ lệ doanh thu cộng tác viên
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Spotlight:</strong> Ghim tối đa 5 bài hát nổi bật
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Schedule Release:</strong> Hẹn giờ phát hành tự động
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Quiet Mode:</strong> Kiểm soát bình luận &amp; ẩn đếm công khai
              </li>
              <li>
                <span className="text-[#FF6B4A] mr-1.5">✓</span>
                <strong className="text-[var(--ink)]">Priority Support:</strong> Ticket hỗ trợ ưu tiên 24/7
              </li>
            </ul>
          </div>
          <button
            onClick={() => openCheckout(proCycle)}
            className="streaming-btn w-full py-3 text-sm cursor-pointer"
          >
            {isArtistPro ? 'Gia hạn Artist Pro qua VietQR' : 'Nâng cấp Artist Pro qua VietQR'}
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <div className="max-w-4xl mx-auto space-y-4 pt-4">
        <h2 className="font-display font-bold text-xl text-[var(--ink)] tracking-tight">
          Lịch sử giao dịch của bạn
        </h2>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--canvas-card)] divide-y divide-[var(--border-hairline)] text-sm">
          {!subInfo || subInfo.transactions.length === 0 ? (
            <div className="p-8 text-center font-sans-ui text-[var(--ink-muted)]">
              Chưa có giao dịch thanh toán nào.
            </div>
          ) : (
            subTxPager.pagedItems.map((tx) => (
              <div
                key={tx.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3 text-[var(--ink)] hover:bg-[var(--canvas-hover)] transition-colors"
              >
                <span className="font-mono tabular-nums text-xs font-semibold text-[#FF6B4A]">
                  #{tx.orderCode}
                </span>
                <span className="font-sans-ui text-sm text-[var(--ink)]">
                  {tx.planName} <span className="text-[var(--ink-muted)]">({tx.paymentMethod})</span>
                </span>
                <span className="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {tx.status} ✓
                </span>
                <span className="font-mono tabular-nums text-sm font-semibold text-[var(--ink)]">
                  {Number(tx.amount).toLocaleString('vi-VN')}₫
                </span>
              </div>
            ))
          )}
        </div>
        <Pagination
          page={subTxPager.page}
          totalItems={subTxPager.totalItems}
          pageSize={subTxPager.pageSize}
          onPageChange={subTxPager.setPage}
        />
      </div>

      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel rounded-lg shadow-2xl max-w-sm w-full p-6 space-y-5 text-center animate-modal-pop">
            <div className="space-y-1.5">
              <h3 className="font-display font-bold text-xl text-[var(--ink)]">
                Quét mã VietQR để thanh toán
              </h3>
              <p className="text-xs font-sans-ui text-[var(--ink-muted)]">
                Gói chọn: <strong className="text-[var(--ink)]">{selectedPlan}</strong> — Tự động kích hoạt ngay sau khi xác nhận.
              </p>
            </div>
            <div className="w-56 h-56 mx-auto bg-white rounded-lg p-4 shadow-lg flex flex-col items-center justify-center space-y-2">
              <QrCode className="w-36 h-36 text-zinc-900" />
              <span className="font-mono tabular-nums text-sm font-bold text-violet-600">
                {PLAN_PRICES[selectedPlan]}
              </span>
            </div>
            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => setShowQrModal(false)}
                className="streaming-btn-secondary flex-1 py-2.5 text-xs cursor-pointer"
              >
                Hủy
              </button>
              <button
                disabled={processing}
                onClick={handleConfirmPayment}
                className="streaming-btn flex-1 py-2.5 text-xs cursor-pointer disabled:opacity-60"
              >
                {processing ? 'Đang kích hoạt...' : 'Xác nhận thanh toán'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPage;
