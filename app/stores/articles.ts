import { defineStore } from 'pinia'
import axios from 'axios'

export interface Article {
  userId: number
  id: number
  title: string
  body: string
}

interface ArticlesState {
  items: Article[]
  selectedId: number | null
  loading: boolean
  error: string | null
  searchQuery: string
  currentPage: number
  pageSize: number
}

export const useArticlesStore = defineStore('articles', {
  state: (): ArticlesState => ({
    items: [],
    selectedId: null,
    loading: false,
    error: null,
    searchQuery: '',
    currentPage: 1,
    pageSize: 10,
  }),
  getters: {
    filteredItems: (state): Article[] => {
      const query = state.searchQuery.trim().toLowerCase()
      if (!query) return state.items
      return state.items.filter((item) => item.title.toLowerCase().includes(query))
    },
    totalPages(): number {
      return Math.max(1, Math.ceil(this.filteredItems.length / this.pageSize))
    },
    paginatedItems(): Article[] {
      const start = (this.currentPage - 1) * this.pageSize
      return this.filteredItems.slice(start, start + this.pageSize)
    },
    selected(): Article | null {
      if (this.selectedId === null) return null
      return this.items.find((item) => item.id === this.selectedId) ?? null
    },
  },
  actions: {
    async fetchArticles() {
      if (this.loading) return
      this.loading = true
      this.error = null

      try {
        const { data } = await axios.get<Article[]>(
          'https://jsonplaceholder.typicode.com/posts'
        )
        this.items = data
        if (!this.selectedId && this.items.length > 0) {
          this.selectedId = this.items[0].id
        }
      } catch (error) {
        this.error =
          error instanceof Error ? error.message : 'No se pudo cargar la lista de artículos.'
      } finally {
        this.loading = false
      }
    },
    setSelected(id: number) {
      this.selectedId = id
    },
    setSearchQuery(query: string) {
      this.searchQuery = query
      this.currentPage = 1
    },
    setPage(page: number) {
      const safePage = Math.min(Math.max(page, 1), this.totalPages)
      this.currentPage = safePage
    },
    nextPage() {
      this.setPage(this.currentPage + 1)
    },
    prevPage() {
      this.setPage(this.currentPage - 1)
    },
  },
})
