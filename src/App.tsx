import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { useCallback, useState } from 'react';
import { Redirect, Route, RouteComponentProps, useHistory } from 'react-router-dom';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

import './theme/variables.css';
import './App.css';

import { TodoProvider } from './context/TodoContext';
import { SplashScreen } from './components/SplashScreen';
import { HomePage } from './pages/HomePage';
import { TaskDetailPage } from './pages/TaskDetailPage';

setupIonicReact();

function HomeRoute() {
  const history = useHistory();
  return <HomePage onOpenTask={(id) => history.push(`/task/${id}`)} />;
}

function TaskDetailRoute({
  match,
}: RouteComponentProps<{ id: string }>) {
  const history = useHistory();
  return (
    <TaskDetailPage
      taskId={match.params.id}
      onBack={() => history.push('/home')}
    />
  );
}

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <IonApp>
      {showSplash && (
        <SplashScreen onFinish={handleSplashFinish} durationMs={2000} />
      )}
      <TodoProvider>
        <IonReactRouter>
          <IonRouterOutlet>
            <Route exact path="/home" component={HomeRoute} />
            <Route exact path="/task/:id" component={TaskDetailRoute} />
            <Route exact path="/">
              <Redirect to="/home" />
            </Route>
          </IonRouterOutlet>
        </IonReactRouter>
      </TodoProvider>
    </IonApp>
  );
};

export default App;
