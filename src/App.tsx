import { ReduxProvider } from "@providers/ReduxProvider";
import { Provider } from "react-redux";

import { QueryProvider } from "@providers/QueryProvider";
import AppRouter from "@router/AppRouter";
import { App as AntdApp } from "antd";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "@/store";
function App() {
  return (
    <AntdApp>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <QueryProvider>
            <AppRouter />
          </QueryProvider>
        </PersistGate>
      </Provider>
    </AntdApp>
  );
}

export default App;
