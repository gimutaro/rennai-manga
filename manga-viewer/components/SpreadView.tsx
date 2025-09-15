'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Spread, Page } from '@/types/manga';

interface SpreadViewProps {
  spread: Spread;
  isActive: boolean;
  onNext: () => void;
  onPrev: () => void;
  onKomaClick: (event: React.MouseEvent<HTMLDivElement>) => void;
}

export default function SpreadView({ spread, isActive, onNext, onPrev, onKomaClick }: SpreadViewProps) {
  const renderPage = (page: Page | 'cover' | 'empty' | undefined, side: 'left' | 'right') => {
    if (!page) return null;

    if (page === 'empty') {
      return <div className="w-[520px] h-[690px] bg-transparent" />;
    }

    if (page === 'cover') {
      const imagePath = side === 'left' ? '/images/cover_front.png' : '/images/cover_back.png';
      return (
        <div className="w-[520px] h-[690px] relative border-[3px] border-black bg-white overflow-hidden">
          <Image
            src={imagePath}
            alt={side === 'left' ? '表紙' : '裏表紙'}
            fill
            className="object-contain"
            priority
          />
        </div>
      );
    }

    return (
      <div className="w-[520px] h-[690px] relative border-[3px] border-black bg-white p-5">
        {renderKomas(page)}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-sm text-gray-600 bg-white px-2 py-1 rounded-lg">
          {page.pageNumber}
        </div>
      </div>
    );
  };

  const renderKomas = (page: Page) => {
    if (page.layout === 'custom' && page.pageNumber === 1) {
      return (
        <>
          <div className="w-full h-[350px] border-[3px] border-black bg-white mb-4 relative overflow-hidden">
            {page.komas[0] && (
              <Image
                src={page.komas[0].imagePath}
                alt={`Koma ${page.komas[0].komaNumber}`}
                fill
                className="object-cover"
              />
            )}
          </div>
          <div className="w-full h-[250px] flex gap-4">
            {page.komas.slice(1).map(koma => (
              <div key={koma.id} className="flex-1 h-full border-[3px] border-black bg-white relative overflow-hidden">
                <Image
                  src={koma.imagePath}
                  alt={`Koma ${koma.komaNumber}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </>
      );
    }

    if (page.layout === 'grid-6') {
      const ratios = page.pageNumber === 2 
        ? ['3:2', '2:3', '3:2'] 
        : ['3.5:1.5', '1.5:3.5', '3.5:1.5'];
      
      return (
        <div className="h-full flex flex-col gap-3">
          {[0, 2, 4].map((startIdx, rowIdx) => (
            <div key={rowIdx} className="flex gap-3 flex-1">
              {page.komas.slice(startIdx, startIdx + 2).map((koma, idx) => {
                const flexValue = ratios[rowIdx].split(':')[idx];
                return (
                  <div
                    key={koma.id}
                    className="border-[3px] border-black bg-white relative overflow-hidden"
                    style={{ flex: flexValue }}
                  >
                    <Image
                      src={koma.imagePath}
                      alt={`Koma ${koma.komaNumber}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      );
    }

    if (page.layout === 'grid-4' && page.pageNumber === 4) {
      return (
        <div className="h-full flex flex-col gap-3">
          <div className="flex gap-3">
            {page.komas.slice(0, 2).map(koma => (
              <div
                key={koma.id}
                className="w-[200px] h-[200px] border-[3px] border-black bg-white relative overflow-hidden"
              >
                <Image
                  src={koma.imagePath}
                  alt={`Koma ${koma.komaNumber}`}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
          {page.komas[2] && (
            <div
              className="flex-1 border-[3px] border-black bg-white relative overflow-hidden cursor-zoom-in"
              onClick={page.komas[2].isClickable ? onKomaClick : undefined}
            >
              <Image
                src={page.komas[2].imagePath}
                alt={`Koma ${page.komas[2].komaNumber}`}
                fill
                className="object-cover"
              />
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <motion.div
      className="absolute inset-0 flex"
      initial={{ opacity: 0 }}
      animate={{ opacity: isActive ? 1 : 0, visibility: isActive ? 'visible' : 'hidden' }}
      transition={{ duration: 0.5 }}
    >
      <div className="relative">
        {renderPage(spread.leftPage, 'left')}
        {spread.leftPage !== 'empty' && (
          <button
            onClick={onNext}
            className="absolute right-0 top-0 h-full w-[50px] hover:bg-black/5 transition-colors z-20"
            aria-label="次のページ"
          >
            <span className="absolute right-4 top-1/2 -translate-y-1/2 border-[15px] border-transparent border-l-gray-700 opacity-0 hover:opacity-50 transition-opacity" />
          </button>
        )}
      </div>
      
      <div className="relative">
        {renderPage(spread.rightPage, 'right')}
        {spread.rightPage !== 'empty' && (
          <button
            onClick={onPrev}
            className="absolute left-0 top-0 h-full w-[50px] hover:bg-black/5 transition-colors z-20"
            aria-label="前のページ"
          >
            <span className="absolute left-4 top-1/2 -translate-y-1/2 border-[15px] border-transparent border-r-gray-700 opacity-0 hover:opacity-50 transition-opacity" />
          </button>
        )}
      </div>

      {/* Center line */}
      <div className="absolute left-1/2 top-0 w-5 h-full -translate-x-1/2 bg-gradient-to-r from-transparent via-black/30 to-transparent pointer-events-none z-10" />
    </motion.div>
  );
}