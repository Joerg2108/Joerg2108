-- Jede <section class="page"> endet mit Seitenumbruch (außer der letzten).
local brk = pandoc.RawBlock('openxml', '<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
function Pandoc(doc)
  local out, n, total = pandoc.List(), 0, 0
  for _, b in ipairs(doc.blocks) do if b.t == 'Div' and b.classes:includes('page') then total = total + 1 end end
  for _, b in ipairs(doc.blocks) do
    if b.t == 'Div' and b.classes:includes('page') then
      n = n + 1
      out:extend(b.content)
      if n < total then out:insert(brk) end
    else out:insert(b) end
  end
  return pandoc.Pandoc(out, doc.meta)
end
