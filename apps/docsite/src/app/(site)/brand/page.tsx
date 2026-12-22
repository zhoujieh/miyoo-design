// Copyright (c) MiYoo.

import type {Metadata} from 'next';
import {BrandStudioPage} from './BrandStudioPage';

export const metadata: Metadata = {
  title: '品牌视觉与资产 · Brand',
  description:
    '米由设计（MiYoo）品牌视觉识别规范、定制中英文字标、灵动鸢尾紫色盘、对内灰阶弹簧 AI 头像与对外 24fps 真 3D 动态表情包资产中心。',
};

export default function BrandRoutePage() {
  return <BrandStudioPage />;
}
