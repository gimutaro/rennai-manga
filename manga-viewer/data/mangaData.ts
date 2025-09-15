import { MangaData } from '@/types/manga';

export const mangaData: MangaData = {
  title: 'マンガ見開きページ',
  coverFront: '/images/cover_front.png',
  coverBack: '/images/cover_back.png',
  spreads: [
    {
      id: 1,
      leftPage: 'cover',
      rightPage: 'empty'
    },
    {
      id: 2,
      leftPage: {
        pageNumber: 1,
        layout: 'custom',
        komas: [
          { id: 'p1_k1', imagePath: '/images/p1_koma1.png', pageNumber: 1, komaNumber: 1 },
          { id: 'p1_k2', imagePath: '/images/p1_koma2.png', pageNumber: 1, komaNumber: 2 },
          { id: 'p1_k3', imagePath: '/images/p1_koma3.png', pageNumber: 1, komaNumber: 3 }
        ]
      },
      rightPage: 'empty'
    },
    {
      id: 3,
      leftPage: {
        pageNumber: 3,
        layout: 'grid-6',
        komas: [
          { id: 'p3_k1', imagePath: '/images/p3_koma1.png', pageNumber: 3, komaNumber: 1 },
          { id: 'p3_k2', imagePath: '/images/p3_koma2.png', pageNumber: 3, komaNumber: 2 },
          { id: 'p3_k3', imagePath: '/images/p3_koma3.png', pageNumber: 3, komaNumber: 3 },
          { id: 'p3_k4', imagePath: '/images/p3_koma4.png', pageNumber: 3, komaNumber: 4 },
          { id: 'p3_k5', imagePath: '/images/p3_koma5.png', pageNumber: 3, komaNumber: 5 },
          { id: 'p3_k6', imagePath: '/images/p3_koma6.png', pageNumber: 3, komaNumber: 6 }
        ]
      },
      rightPage: {
        pageNumber: 2,
        layout: 'grid-6',
        komas: [
          { id: 'p2_k1', imagePath: '/images/p2_koma1.png', pageNumber: 2, komaNumber: 1 },
          { id: 'p2_k2', imagePath: '/images/p2_koma2.png', pageNumber: 2, komaNumber: 2 },
          { id: 'p2_k3', imagePath: '/images/p2_koma3.png', pageNumber: 2, komaNumber: 3 },
          { id: 'p2_k4', imagePath: '/images/p2_koma4.png', pageNumber: 2, komaNumber: 4 },
          { id: 'p2_k5', imagePath: '/images/p2_koma5.png', pageNumber: 2, komaNumber: 5 },
          { id: 'p2_k6', imagePath: '/images/p2_koma6.png', pageNumber: 2, komaNumber: 6 }
        ]
      }
    },
    {
      id: 4,
      leftPage: {
        pageNumber: 5,
        layout: 'single',
        komas: []
      },
      rightPage: {
        pageNumber: 4,
        layout: 'grid-4',
        komas: [
          { id: 'p4_k1', imagePath: '/images/p4_koma1.png', pageNumber: 4, komaNumber: 1 },
          { id: 'p4_k2', imagePath: '/images/p4_koma2.png', pageNumber: 4, komaNumber: 2 },
          { id: 'p4_k3', imagePath: '/images/p4_koma3.png', pageNumber: 4, komaNumber: 3, isClickable: true }
        ]
      }
    },
    {
      id: 5,
      leftPage: 'empty',
      rightPage: 'cover'
    }
  ]
};