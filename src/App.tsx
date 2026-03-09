import { Redirect, Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Login from './pages/Login';
import Signup from './pages/Signup';
<<<<<<< HEAD
import ResetPassword from './pages/ResetPassword';
import GoogleAuthSuccess from './pages/GoogleAuthSuccess';
import CompleteProfile from './pages/CompleteProfile';
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
import EmployeeDashboard from './pages/EmployeeDashboard';
import HRDashboard from './pages/HRDashboard';
import PrivateRoute from './components/PrivateRoute';
import { AuthProvider } from './context/AuthContext';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <AuthProvider>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route exact path="/login" component={Login} />
          <Route exact path="/signup" component={Signup} />
<<<<<<< HEAD
          <Route exact path="/reset-password/:resetToken" component={ResetPassword} />
          <Route exact path="/auth/google/success" component={GoogleAuthSuccess} />
          <Route exact path="/complete-profile" component={CompleteProfile} />
=======
>>>>>>> 5f9489faba5a1ddbf4d3a03b5fa61918b085dc19
          <PrivateRoute 
            exact 
            path="/employee/dashboard" 
            component={EmployeeDashboard} 
            role="employee" 
          />
          <PrivateRoute 
            exact 
            path="/hr/dashboard" 
            component={HRDashboard} 
            role="hr" 
          />
          <Route exact path="/">
            <Redirect to="/login" />
          </Route>
        </IonRouterOutlet>
      </IonReactRouter>
    </AuthProvider>
  </IonApp>
);

export default App;