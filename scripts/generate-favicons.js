/**
 * 파비콘 생성 스크립트
 * SVG 파비콘을 여러 크기의 PNG 파일로 변환합니다.
 */

import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ES 모듈에서 __dirname 대체
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 생성할 파비콘 크기들
const FAVICON_SIZES = [16, 32, 48, 96, 152, 180, 192, 512];

// 파일 경로 설정
const SVG_PATH = path.join(__dirname, '../public/favicon.svg');
const PUBLIC_DIR = path.join(__dirname, '../public');

/**
 * 파비콘 파일들을 생성하는 메인 함수
 */
async function generateFavicons() {
  try {
    console.log('🚢 대항해시대 Lite 파비콘 생성을 시작합니다...');
    
    // SVG 파일이 존재하는지 확인
    if (!fs.existsSync(SVG_PATH)) {
      throw new Error(`SVG 파일을 찾을 수 없습니다: ${SVG_PATH}`);
    }

    // public 디렉토리가 없으면 생성
    if (!fs.existsSync(PUBLIC_DIR)) {
      fs.mkdirSync(PUBLIC_DIR, { recursive: true });
    }

    // 각 크기별로 PNG 파일 생성
    for (const size of FAVICON_SIZES) {
      const outputPath = path.join(PUBLIC_DIR, `favicon-${size}x${size}.png`);
      
      await sharp(SVG_PATH)
        .resize(size, size)
        .png({
          quality: 90,
          compressionLevel: 9
        })
        .toFile(outputPath);
      
      console.log(`✅ 생성 완료: favicon-${size}x${size}.png`);
    }

    // 기본 favicon.ico 생성 (32x32)
    const icoPath = path.join(PUBLIC_DIR, 'favicon.ico');
    await sharp(SVG_PATH)
      .resize(32, 32)
      .png()
      .toFile(icoPath);
    
    console.log('✅ 생성 완료: favicon.ico');

    // Apple Touch Icon 생성 (180x180)
    const appleTouchPath = path.join(PUBLIC_DIR, 'apple-touch-icon.png');
    await sharp(SVG_PATH)
      .resize(180, 180)
      .png({
        quality: 95,
        compressionLevel: 9
      })
      .toFile(appleTouchPath);
    
    console.log('✅ 생성 완료: apple-touch-icon.png');

    console.log('🎉 모든 파비콘이 성공적으로 생성되었습니다!');
    
  } catch (error) {
    console.error('❌ 파비콘 생성 중 오류 발생:', error.message);
    process.exit(1);
  }
}

// 스크립트 실행
generateFavicons();

export { generateFavicons }; 