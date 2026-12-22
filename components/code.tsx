import { bundledLanguages, codeToHtml } from 'shiki'

// Notion 与 shiki 名称不同的语言
const aliases: Record<string, string> = {
  'c++': 'cpp',
  'c#': 'csharp',
  'f#': 'fsharp',
  'objective-c': 'objc',
  'visual basic': 'vb',
  'vb.net': 'vb',
  webassembly: 'wasm'
}

/** 在服务端完成高亮，浏览器不需要加载脚本 */
export async function Code({
  code,
  language
}: {
  code: string
  language: string
}) {
  const name = aliases[language] ?? language
  const html = await codeToHtml(code, {
    lang: name in bundledLanguages ? name : 'text',
    themes: { light: 'min-light', dark: 'min-dark' },
    defaultColor: 'light-dark()'
  })
  return <div className='code' dangerouslySetInnerHTML={{ __html: html }} />
}
