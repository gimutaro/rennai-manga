'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';

export default function MangaViewer() {
  const [currentSpread, setCurrentSpread] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [showAIBot, setShowAIBot] = useState(false);
  const [aiResponse, setAiResponse] = useState('ごめん、少し遅れちゃった！');
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bookRootRef = useRef<HTMLDivElement>(null);
  
  const totalSpreads = 5;

  const showSpread = useCallback((n: number) => {
    if (isZoomed) return;
    setCurrentSpread(n);
  }, [isZoomed]);

  const nextSpread = useCallback(() => {
    if (isZoomed) return;
    if (currentSpread < totalSpreads) {
      showSpread(currentSpread + 1);
    }
  }, [currentSpread, totalSpreads, isZoomed, showSpread]);

  const prevSpread = useCallback(() => {
    if (isZoomed) return;
    if (currentSpread > 1) {
      showSpread(currentSpread - 1);
    }
  }, [currentSpread, isZoomed, showSpread]);

  const zoomIntoKoma = useCallback((komaEl: HTMLElement) => {
    if (isZoomed) return;
    
    const rect = komaEl.getBoundingClientRect();
    const bookRect = bookRootRef.current?.getBoundingClientRect();
    
    if (bookRect) {
      // コマの中心座標をbook要素の相対位置で計算
      const cx = rect.left + rect.width / 2 - bookRect.left;
      const cy = rect.top + rect.height / 2 - bookRect.top;
      
      if (bookRootRef.current) {
        bookRootRef.current.style.setProperty('--zoom-origin-x', `${cx}px`);
        bookRootRef.current.style.setProperty('--zoom-origin-y', `${cy}px`);
        document.body.style.overflow = 'hidden';
        bookRootRef.current.classList.add('zooming-in');
      }
    }
    
    const zoomOverlay = document.getElementById('zoomOverlay');
    if (zoomOverlay) {
      zoomOverlay.classList.add('active');
    }
    
    setTimeout(() => {
      setShowAIBot(true);
      generateImageBackground();
      setAiResponse('ごめん、少し遅れちゃった！');
    }, 600);
    
    setIsZoomed(true);
  }, [isZoomed]);

  const zoomOut = useCallback(() => {
    if (!isZoomed) return;
    
    setShowAIBot(false);
    
    if (bookRootRef.current) {
      bookRootRef.current.classList.remove('zooming-in');
      bookRootRef.current.classList.add('zooming-out');
    }
    
    const zoomOverlay = document.getElementById('zoomOverlay');
    if (zoomOverlay) {
      zoomOverlay.classList.remove('active');
    }
    
    setTimeout(() => {
      if (bookRootRef.current) {
        bookRootRef.current.classList.remove('zooming-out');
      }
      setAiResponse('ごめん、少し遅れちゃった！');
      setUserInput('');
      setIsZoomed(false);
      document.body.style.overflow = 'auto';
    }, 720);
  }, [isZoomed]);

  const generateImageBackground = () => {
    const container = document.getElementById('imageBackground');
    if (container) {
      container.innerHTML = '';
      // 単一の大きな背景画像として設定
      container.style.backgroundImage = 'url(/images/aibot_image.png)';
      container.style.backgroundSize = 'contain';
      container.style.backgroundPosition = 'center';
      container.style.backgroundRepeat = 'no-repeat';
      container.style.opacity = '1';
    }
  };

  const sendMessage = async () => {
    const message = userInput.trim();
    if (!message || isLoading) return;

    setIsLoading(true);
    setAiResponse('考え中...');
    setUserInput('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });

      if (res.ok) {
        const data = await res.json();
        setAiResponse(data.response || 'エラーが発生しました');
      } else {
        setAiResponse('APIエラーが発生しました');
      }
    } catch (error) {
      setAiResponse('通信エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  // Keyboard and touch handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isZoomed) {
        if (e.key === 'Escape') zoomOut();
        return;
      }
      if (e.key === 'ArrowLeft') nextSpread();
      else if (e.key === 'ArrowRight') prevSpread();
    };

    let startX = 0;
    const handleTouchStart = (e: TouchEvent) => {
      startX = e.changedTouches[0].screenX;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const endX = e.changedTouches[0].screenX;
      const diff = startX - endX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) nextSpread();
        else prevSpread();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('touchstart', handleTouchStart);
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isZoomed, nextSpread, prevSpread, zoomOut]);

  const handleKomaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    zoomIntoKoma(e.currentTarget);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <>
      <div className="book-container" ref={bookRootRef} id="bookRoot">
        {/* Spread 1 - Cover */}
        <div className={`spread has-empty ${currentSpread === 1 ? 'active' : ''}`} data-spread="1">
          <div className="page left">
            <div className="cover-container" id="front-cover" data-asset="cover_front">
              <Image
                className="cover-image koma-img-el"
                alt="cover_front"
                src="/images/cover_front.png"
                fill
                onLoad={(e) => {
                  const img = e.target as HTMLImageElement;
                  img.style.display = 'block';
                  img.parentElement?.classList.add('has-image');
                }}
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  img.style.display = 'none';
                }}
              />
              <div className="cover-placeholder">表紙</div>
            </div>
            <div className="nav-area next" onClick={nextSpread}></div>
          </div>
          <div className="page right empty"></div>
        </div>

        {/* Spread 2 - Page 1 + Back Cover */}
        <div className={`spread ${currentSpread === 2 ? 'active' : ''}`} data-spread="2">
          <div className="page left">
            <div className="manga-page" data-page="1">
              <div className="koma-1 koma" data-koma="1" data-asset="p1_koma1">
                <Image className="koma-img-el" alt="p1_koma1" src="/images/p1_koma1.png" fill />
              </div>
              <div className="koma-container-bottom">
                <div className="koma-2 koma" data-koma="2" data-asset="p1_koma2">
                  <Image className="koma-img-el" alt="p1_koma2" src="/images/p1_koma2.png" fill />
                </div>
                <div className="koma-3 koma" data-koma="3" data-asset="p1_koma3">
                  <Image className="koma-img-el" alt="p1_koma3" src="/images/p1_koma3.png" fill />
                </div>
              </div>
              <div className="page-number">1</div>
            </div>
            <div className="nav-area next" onClick={nextSpread}></div>
          </div>
          <div className="page right">
            <div className="front-inside">
              <div className="qr-code-area" aria-label="QR"></div>
            </div>
            <div className="nav-area prev" onClick={prevSpread}></div>
          </div>
        </div>

        {/* Spread 3 - Page 3 (left) + Page 2 (right) */}
        <div className={`spread ${currentSpread === 3 ? 'active' : ''}`} data-spread="3">
          <div className="page left">
            <div className="manga-page layout-p3" data-page="3">
              <div className="row top">
                <div className="koma left" data-koma="1" data-asset="p3_koma1">
                  <Image className="koma-img-el" alt="p3_koma1" src="/images/p3_koma1.png" fill />
                </div>
                <div className="koma right" data-koma="2" data-asset="p3_koma2">
                  <Image className="koma-img-el" alt="p3_koma2" src="/images/p3_koma2.png" fill />
                </div>
              </div>
              <div className="row mid">
                <div className="koma left" data-koma="4" data-asset="p3_koma4">
                  <Image className="koma-img-el" alt="p3_koma4" src="/images/p3_koma4.png" fill />
                </div>
                <div className="koma right" data-koma="3" data-asset="p3_koma3">
                  <Image className="koma-img-el" alt="p3_koma3" src="/images/p3_koma3.png" fill />
                </div>
              </div>
              <div className="row bottom">
                <div className="koma left" data-koma="5" data-asset="p3_koma5">
                  <Image className="koma-img-el" alt="p3_koma5" src="/images/p3_koma5.png" fill />
                </div>
                <div className="koma right" data-koma="6" data-asset="p3_koma6">
                  <Image className="koma-img-el" alt="p3_koma6" src="/images/p3_koma6.png" fill />
                </div>
              </div>
              <div className="page-number">3</div>
            </div>
            <div className="nav-area next" onClick={nextSpread}></div>
          </div>
          <div className="page right">
            <div className="manga-page layout-p2" data-page="2">
              <div className="row top">
                <div className="koma left" data-koma="1" data-asset="p2_koma1">
                  <Image className="koma-img-el" alt="p2_koma1" src="/images/p2_koma1.png" fill />
                </div>
                <div className="koma right" data-koma="2" data-asset="p2_koma2">
                  <Image className="koma-img-el" alt="p2_koma2" src="/images/p2_koma2.png" fill />
                </div>
              </div>
              <div className="row mid">
                <div className="koma left" data-koma="4" data-asset="p2_koma4">
                  <Image className="koma-img-el" alt="p2_koma4" src="/images/p2_koma4.png" fill />
                </div>
                <div className="koma right" data-koma="3" data-asset="p2_koma3">
                  <Image className="koma-img-el" alt="p2_koma3" src="/images/p2_koma3.png" fill />
                </div>
              </div>
              <div className="row bottom">
                <div className="koma left" data-koma="5" data-asset="p2_koma5">
                  <Image className="koma-img-el" alt="p2_koma5" src="/images/p2_koma5.png" fill />
                </div>
                <div className="koma right" data-koma="6" data-asset="p2_koma6">
                  <Image className="koma-img-el" alt="p2_koma6" src="/images/p2_koma6.png" fill />
                </div>
              </div>
              <div className="page-number">2</div>
            </div>
            <div className="nav-area prev" onClick={prevSpread}></div>
          </div>
        </div>

        {/* Spread 4 - Page 5 (left) + Page 4 (right) */}
        <div className={`spread ${currentSpread === 4 ? 'active' : ''}`} data-spread="4">
          <div className="page left">
            <div className="manga-page">
              <div className="page-number">5</div>
            </div>
            <div className="nav-area next" onClick={nextSpread}></div>
          </div>
          <div className="page right">
            <div className="manga-page layout-p4" data-page="4">
              <div className="row top">
                <div className="koma" data-koma="1" data-asset="p4_koma1">
                  <Image className="koma-img-el" alt="p4_koma1" src="/images/p4_koma1.png" fill />
                </div>
                <div className="koma" data-koma="2" data-asset="p4_koma2">
                  <Image className="koma-img-el" alt="p4_koma2" src="/images/p4_koma2.png" fill />
                </div>
              </div>
              <div className="row bottom">
                <div className="koma" data-koma="3" data-asset="p4_koma3" id="p4k3" onClick={handleKomaClick}>
                  <Image className="koma-img-el" alt="p4_koma3" src="/images/p4_koma3.png" fill />
                </div>
              </div>
              <div className="page-number">4</div>
            </div>
            <div className="nav-area prev" onClick={prevSpread}></div>
          </div>
        </div>

        {/* Spread 5 - Back Cover */}
        <div className={`spread has-empty ${currentSpread === 5 ? 'active' : ''}`} data-spread="5">
          <div className="page left empty"></div>
          <div className="page right">
            <div className="cover-container" id="back-cover" data-asset="cover_back">
              <div className="cover-placeholder">裏表紙</div>
            </div>
            <div className="nav-area prev" onClick={prevSpread}></div>
          </div>
        </div>
      </div>

      {/* Zoom Overlay */}
      <div className="zoom-overlay" id="zoomOverlay"></div>

      {/* AI Bot */}
      <div className={`ai-bot-wrapper ${showAIBot ? 'active' : ''}`} id="aiBotWrapper">
        <div className="ai-bot-container relative">
          <div className="image-background" id="imageBackground"></div>
          
          {/* 回答表示エリア - 横幅を狭く、縦幅を長く */}
          <div className={`absolute top-[60%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/5 max-w-[450px] max-h-[55vh] bg-white/95 border-4 border-black rounded-lg p-5 shadow-xl overflow-y-auto ${aiResponse ? 'block' : 'hidden'}`} id="aiResponseArea">
            <div className="text-black text-sm leading-relaxed font-medium text-center" id="aiResponseText" style={{fontFamily: 'Helvetica Neue, Arial, Hiragino Sans, Hiragino Kaku Gothic ProN, Meiryo, sans-serif'}}>
              {aiResponse}
            </div>
          </div>
          
          {/* 入力フォーム - 高品質デザイン */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-4/5 max-w-[600px]">
            <div className="bg-gradient-to-b from-white to-gray-50 border-4 border-black rounded-xl p-5 shadow-2xl backdrop-blur-sm">
              <form onSubmit={handleSubmit} className="flex gap-2 items-end">
                <div className="flex-1">
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="ここに質問を書いてください..."
                    className="w-full px-4 py-4 text-sm border-3 border-gray-300 rounded-lg bg-white text-black outline-none focus:border-black focus:ring-2 focus:ring-black/10 transition-all placeholder:text-gray-400 shadow-inner"
                    disabled={isLoading}
                    autoComplete="off"
                    style={{fontFamily: 'Helvetica Neue, Arial, Hiragino Sans, Hiragino Kaku Gothic ProN, Meiryo, sans-serif'}}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading || !userInput.trim()}
                  className="px-6 py-3 bg-gradient-to-b from-blue-600 to-blue-700 text-white border-2 border-blue-600 rounded-lg text-sm font-bold cursor-pointer transition-all hover:from-blue-700 hover:to-blue-800 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 disabled:shadow-none active:translate-y-0"
                  style={{fontFamily: 'Helvetica Neue, Arial, Hiragino Sans, Hiragino Kaku Gothic ProN, Meiryo, sans-serif'}}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                      処理中
                    </span>
                  ) : '回答'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Close Button */}
      <button
        onClick={zoomOut}
        className={`fixed top-5 right-10 text-white text-2xl font-bold cursor-pointer bg-blue-600 border-3 border-blue-700 w-12 h-12 rounded flex items-center justify-center hover:bg-blue-700 transition-all z-50 ${showAIBot ? 'opacity-90 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        id="backBtn"
        style={{fontFamily: 'Helvetica Neue, Arial, Hiragino Sans, Hiragino Kaku Gothic ProN, Meiryo, sans-serif'}}
      >
        ×
      </button>
    </>
  );
}