import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./styles/global.css";
import { store } from "./store/index.js";
import App from "./App.jsx";
import { registerServiceWorker } from "./utils/pwa.js";

// react-query 的設定：資料讀過一次就一直用（槍的資料不會在瀏覽途中改變），不在切回分頁時重抓
const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity, refetchOnWindowFocus: false, retry: 1 } }
});

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <App />
      </HashRouter>
    </QueryClientProvider>
  </Provider>
);

registerServiceWorker();
