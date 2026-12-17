/** 一个文件直接保存。多个文件先让人挑选，再逐个保存，不打成压缩包。 */
export function saveMode(count: number): 'direct' | 'pick' {
   return count > 1 ? 'pick' : 'direct';
}
