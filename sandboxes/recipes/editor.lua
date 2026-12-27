-- Offline-first Neovim configuration. Provisioning installs every plugin/parser;
-- startup is read-only and cannot invoke a package manager or contact the network.
local shared = "/opt/nvim"
local plugins = shared .. "/plugins"
local parser_dir = shared .. "/parser"
local agent = vim.fn.expand("~")
vim.opt.runtimepath:prepend(plugins .. "/lazy.nvim")
vim.opt.runtimepath:append(plugins .. "/nvim-treesitter")
vim.opt.packpath:append(shared)
vim.opt.number = true
vim.opt.signcolumn = "yes"
vim.opt.updatetime = 300
vim.opt.completeopt = { "menu", "menuone", "noselect" }
vim.opt.termguicolors = true
vim.opt.swapfile = false
vim.opt.backup = false
vim.opt.undofile = true
vim.opt.undodir = agent .. "/.local/state/nvim/undo//"
vim.opt.directory = agent .. "/.cache/nvim/swap//"
vim.opt.runtimepath:append(shared)

require("lazy").setup({
  { dir = plugins .. "/plenary.nvim", name = "plenary.nvim", lazy = false },
  { dir = plugins .. "/nvim-treesitter", name = "nvim-treesitter", lazy = false },
  { dir = plugins .. "/nvim-lspconfig", name = "nvim-lspconfig", lazy = false },
  { dir = plugins .. "/blink.lib", name = "blink.lib", lazy = false },
  { dir = plugins .. "/blink.cmp", name = "blink.cmp", lazy = false, dependencies = { "blink.lib" } },
  { dir = plugins .. "/telescope.nvim", name = "telescope.nvim", lazy = false, dependencies = { "plenary.nvim" } },
  { dir = plugins .. "/gitsigns.nvim", name = "gitsigns.nvim", lazy = false },
  { dir = plugins .. "/conform.nvim", name = "conform.nvim", lazy = false },
}, {
  root = agent .. "/.local/share/nvim/lazy",
  lockfile = shared .. "/lazy-lock.json",
  install = { missing = false },
  checker = { enabled = false },
  change_detection = { enabled = false, notify = false },
  rocks = { enabled = false },
  pkg = { enabled = false },
  performance = { rtp = { paths = { shared, plugins .. "/nvim-treesitter/runtime" } } },
})

require("gitsigns").setup()
require("blink.cmp").setup({ fuzzy = { implementation = "rust" } })
require("conform").setup({ formatters_by_ft = {
  lua = { "stylua" }, python = { "ruff_format" },
  javascript = { "prettier" }, typescript = { "prettier" }, typescriptreact = { "prettier" },
  json = { "prettier" }, markdown = { "prettier" }, sh = { "shfmt" }, bash = { "shfmt" },
} })

vim.lsp.config("*", { capabilities = require("blink.cmp").get_lsp_capabilities() })
vim.lsp.enable({ "clangd", "gopls", "rust_analyzer", "ts_ls", "pyright" })

local filetypes = {
  c = { "c" }, cpp = { "cpp" }, rust = { "rust" }, go = { "go" },
  python = { "python" }, javascript = { "javascript" }, typescript = { "typescript" },
  tsx = { "typescriptreact" }, java = { "java" }, c_sharp = { "cs" },
  bash = { "sh", "bash" }, solidity = { "solidity" }, lua = { "lua" },
}
for language, patterns in pairs(filetypes) do
  vim.treesitter.language.add(language, { path = parser_dir .. "/" .. language .. ".so" })
  vim.api.nvim_create_autocmd("FileType", { pattern = patterns, callback = function(args)
    vim.treesitter.start(args.buf)
  end })
end

vim.keymap.set("n", "<leader>ff", "<cmd>Telescope find_files<cr>", { desc = "Find files" })
vim.keymap.set("n", "<leader>fg", "<cmd>Telescope live_grep<cr>", { desc = "Search text" })
vim.keymap.set("n", "<leader>e", vim.diagnostic.open_float, { desc = "Line diagnostics" })
vim.keymap.set("n", "<leader>f", function() require("conform").format({ async = true }) end, { desc = "Format buffer" })
