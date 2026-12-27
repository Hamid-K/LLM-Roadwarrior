local ok, err = pcall(function()
  assert(vim.v.errmsg == "", vim.v.errmsg)
  assert(vim.fn.has("nvim-0.13") == 1)
  local samples = {
    c = "int main(void) { return 0; }",
    cpp = "int main() { return 0; }",
    rust = "fn main() {}",
    go = "package main\nfunc main() {}",
    python = "def sample(x):\n    return x + 1",
    javascript = "const sample = 1;",
    typescript = "const sample: number = 1;",
    tsx = "const sample = <div>Hello</div>;",
    java = "class Sample { int value = 1; }",
    c_sharp = "class Sample { int value = 1; }",
    bash = "printf '%s\\n' hello",
    solidity = "pragma solidity ^0.8.0; contract Sample { uint value; }",
    lua = "local sample = 1",
  }
  for language, sample in pairs(samples) do
    vim.cmd("enew!")
    vim.bo.filetype = ({tsx = "typescriptreact", c_sharp = "cs", bash = "sh"})[language] or language
    vim.api.nvim_buf_set_lines(0, 0, -1, false, vim.split(sample, "\n"))
    vim.treesitter.start(0, language)
    local tree = vim.treesitter.get_parser(0, language):parse()[1]
    assert(not tree:root():has_error(), language .. " failed to parse valid source")
    local query = assert(vim.treesitter.query.get(language, "highlights"), language .. " lacks highlight queries")
    local captures = 0
    for _ in query:iter_captures(tree:root(), 0) do captures = captures + 1 end
    assert(captures > 0, language .. " produced no highlight captures")
    assert(vim.treesitter.highlighter.active[vim.api.nvim_get_current_buf()])
    print("HIGHLIGHT_OK " .. language)
  end
  require("telescope.builtin")
  require("blink.cmp")
  assert(vim.fn.executable(vim.lsp.config.clangd.cmd[1]) == 1)
end)
if not ok then
  io.stderr:write(tostring(err) .. "\n")
  vim.cmd("cquit 1")
end
vim.cmd("qa!")
