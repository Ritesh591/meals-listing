import { useState, useEffect } from 'react'
import { Moon, Sun, Utensils, Search, ChefHat, Globe, LayoutGrid, Clock, ChevronLeft, ChevronRight, X, PlayCircle, BookOpen } from 'lucide-react'

interface Meal {
  idMeal: string
  strMeal: string
  strMealThumb: string
  strCategory: string
  strArea: string
  strInstructions: string
  strTags: string
  strYoutube: string
  [key: string]: any
}

interface ApiResponse {
  data: {
    data: Meal[]
    page: number
    limit: number
    totalPages: number
    previousPage: boolean
    nextPage: boolean
    totalItems: number
    currentPageItems: number
  }
}

function App() {
  const [meals, setMeals] = useState<Meal[]>([])
  const [loading, setLoading] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  
  // Modal state
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null)

  // Initialize dark mode
  useEffect(() => {
    // Check localStorage or system preference
    const isDark = localStorage.getItem('darkMode') === 'true' || 
                   (!('darkMode' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
    
    setDarkMode(isDark)
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode
    setDarkMode(newDarkMode)
    localStorage.setItem('darkMode', String(newDarkMode))
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  // Fetch meals
  useEffect(() => {
    const fetchMeals = async () => {
      setLoading(true)
      try {
        const response = await fetch(`https://api.freeapi.app/api/v1/public/meals?page=${page}&limit=12`)
        const data: ApiResponse = await response.json()
        setMeals(data.data.data)
        setTotalPages(data.data.totalPages)
      } catch (error) {
        console.error('Failed to fetch meals:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMeals()
  }, [page])

  // Prevent scrolling when modal is open
  useEffect(() => {
    if (selectedMeal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [selectedMeal])

  const filteredMeals = meals.filter(meal => 
    meal.strMeal.toLowerCase().includes(searchTerm.toLowerCase()) || 
    meal.strCategory.toLowerCase().includes(searchTerm.toLowerCase()) ||
    meal.strArea.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getIngredients = (meal: Meal) => {
    const ingredients = []
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`]
      const measure = meal[`strMeasure${i}`]
      if (ingredient && ingredient.trim() !== '') {
        ingredients.push({ ingredient, measure })
      }
    }
    return ingredients
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-panel border-b border-gray-200 dark:border-gray-800">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white shadow-lg">
              <Utensils size={24} />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-red-600 hidden sm:block">
              GourmetGrid
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <input 
                type="text" 
                placeholder="Search recipes, categories..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64 pl-10 pr-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 border border-transparent focus:border-orange-500 focus:bg-white dark:focus:bg-gray-900 outline-none transition-all"
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            </div>
            
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors focus:outline-none"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={22} className="text-orange-400" /> : <Moon size={22} className="text-gray-600" />}
            </button>
          </div>
        </div>
        
        {/* Mobile Search */}
        <div className="md:hidden px-4 pb-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search recipes, categories..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 border border-transparent focus:border-orange-500 focus:bg-white dark:focus:bg-gray-900 outline-none transition-all"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h2 className="text-3xl md:text-4xl font-bold mb-2">Discover Delicious Meals</h2>
          <p className="text-gray-500 dark:text-gray-400">Explore culinary delights from around the world.</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
          </div>
        ) : (
          <>
            {filteredMeals.length === 0 ? (
              <div className="text-center py-20 animate-fade-in">
                <ChefHat size={64} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">No meals found</h3>
                <p className="text-gray-400 mt-2">Try adjusting your search terms.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredMeals.map((meal, index) => (
                  <div 
                    key={meal.idMeal} 
                    onClick={() => setSelectedMeal(meal)}
                    className="group bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all duration-300 animate-fade-in flex flex-col cursor-pointer hover:-translate-y-1"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="relative overflow-hidden aspect-[4/3]">
                      <img 
                        src={meal.strMealThumb} 
                        alt={meal.strMeal} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="bg-white/90 dark:bg-black/80 text-orange-600 dark:text-orange-400 px-4 py-2 rounded-full font-semibold flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                          <BookOpen size={16} /> Read Recipe
                        </div>
                      </div>
                      <div className="absolute top-3 right-3 bg-white/90 dark:bg-black/90 backdrop-blur text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                        <Globe size={12} className="text-orange-500" />
                        {meal.strArea}
                      </div>
                    </div>
                    
                    <div className="p-5 flex flex-col flex-grow">
                      <div className="flex items-center gap-2 text-xs font-medium text-orange-500 mb-2">
                        <LayoutGrid size={14} />
                        {meal.strCategory}
                      </div>
                      
                      <h3 className="text-lg font-bold mb-2 line-clamp-1 group-hover:text-orange-500 transition-colors">
                        {meal.strMeal}
                      </h3>
                      
                      <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-3 mb-4 flex-grow">
                        {meal.strInstructions}
                      </p>
                      
                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
                        <span className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                          <Clock size={14} />
                          ~30 mins
                        </span>
                        <span className="text-sm font-semibold text-orange-500">
                          View Recipe
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {!searchTerm && totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-12 mb-8 animate-fade-in">
                <button 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-full border border-gray-200 dark:border-gray-700 disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus:outline-none"
                >
                  <ChevronLeft size={20} />
                </button>
                <span className="font-medium text-sm">
                  Page {page} of {totalPages}
                </span>
                <button 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded-full border border-gray-200 dark:border-gray-700 disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus:outline-none"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </>
        )}
      </main>
      
      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 mt-12 py-8 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4 text-center text-gray-500 dark:text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} GourmetGrid. Powered by FreeAPI.</p>
        </div>
      </footer>

      {/* Recipe Modal */}
      {selectedMeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedMeal(null)}
          ></div>
          <div className="relative bg-white dark:bg-gray-900 w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-fade-in">
            
            {/* Close button */}
            <button 
              onClick={() => setSelectedMeal(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
            >
              <X size={20} />
            </button>

            {/* Image side */}
            <div className="w-full md:w-2/5 h-64 md:h-auto relative shrink-0">
              <img 
                src={selectedMeal.strMealThumb} 
                alt={selectedMeal.strMeal} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-black/80"></div>
              <div className="absolute bottom-4 left-4 right-4 md:right-auto md:left-4 md:bottom-6 text-white text-shadow">
                <div className="flex items-center gap-2 mb-2 text-sm font-medium text-orange-300">
                  <LayoutGrid size={16} />
                  <span>{selectedMeal.strCategory}</span>
                  <span className="mx-1">•</span>
                  <Globe size={16} />
                  <span>{selectedMeal.strArea}</span>
                </div>
                <h2 className="text-3xl font-bold leading-tight">{selectedMeal.strMeal}</h2>
              </div>
            </div>

            {/* Content side */}
            <div className="w-full md:w-3/5 overflow-y-auto p-6 md:p-8 custom-scrollbar">
              
              {/* Tags and Links */}
              <div className="flex flex-wrap items-center gap-3 mb-8 pb-6 border-b border-gray-100 dark:border-gray-800">
                {selectedMeal.strTags && selectedMeal.strTags.split(',').map(tag => (
                  <span key={tag} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs font-medium rounded-full">
                    #{tag.trim()}
                  </span>
                ))}
                {selectedMeal.strYoutube && (
                  <a 
                    href={selectedMeal.strYoutube} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-sm font-medium text-red-500 hover:text-red-600 transition-colors ml-auto"
                  >
                    <PlayCircle size={18} /> Watch Video
                  </a>
                )}
              </div>

              {/* Ingredients */}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Utensils size={20} className="text-orange-500" />
                  Ingredients
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {getIngredients(selectedMeal).map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                      <span className="font-medium text-gray-800 dark:text-gray-200">{item.ingredient}</span>
                      <span className="text-sm text-orange-600 dark:text-orange-400 font-medium bg-orange-100 dark:bg-orange-500/10 px-2 py-1 rounded">
                        {item.measure}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <ChefHat size={20} className="text-orange-500" />
                  Instructions
                </h3>
                <div className="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 space-y-4 leading-relaxed">
                  {selectedMeal.strInstructions.split('\r\n').filter(p => p.trim() !== '').map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>
              
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
