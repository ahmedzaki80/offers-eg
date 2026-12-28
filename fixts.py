import io
p = 'src/lib/supabase/server.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace(
    "      setAll(list) {",
    "      setAll(list: { name: string; value: string; options?: Record<string, unknown> }[]) {",
)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
