// Gemini API 관련 코드가 제거되었습니다.

/**
 * 주어진 항구 이름과 원본 설명을 기반으로 항구 설명을 생성합니다.
 * Gemini API 대신 목(mock) 데이터를 사용합니다.
 * @param portName 항구 이름
 * @param portOriginalHint 항구의 원래 설명 또는 힌트
 * @returns 생성된 항구 설명 (목 데이터)
 */
export async function generatePortDescription(portName: string, portOriginalHint: string): Promise<string> {
  // portOriginalHint가 유효한 문자열이면 그대로 사용합니다.
  const hintText = typeof portOriginalHint === 'string' && portOriginalHint.trim().length > 0
    ? portOriginalHint
    : `이곳은 ${portName} 항구입니다. 탐험가들을 위한 새로운 기회가 가득한 곳입니다.`;

  // console.log(`Mock description generated for ${portName}: ${hintText}`);
  // 실제 API 호출 없이 즉시 힌트 텍스트 또는 기본 목업 설명을 반환합니다.
  return Promise.resolve(hintText);
}
