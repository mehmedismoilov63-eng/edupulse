package uz.edupulse.android.navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import uz.edupulse.android.core.auth.homeRoute
import uz.edupulse.android.core.realtime.RealtimeViewModel
import uz.edupulse.android.feature.admin.AdminDashboardScreen
import uz.edupulse.android.feature.auth.AuthViewModel
import uz.edupulse.android.feature.auth.LoginScreen
import uz.edupulse.android.feature.parent.ParentDashboardScreen
import uz.edupulse.android.feature.student.StudentDashboardScreen
import uz.edupulse.android.feature.student.StudentStoreScreen
import uz.edupulse.android.feature.student.StudentTasksScreen
import uz.edupulse.android.feature.superadmin.SuperAdminDashboardScreen
import uz.edupulse.android.feature.teacher.TeacherTodayScreen

@Composable
fun EduPulseNavHost() {
    val navController = rememberNavController()
    val authViewModel: AuthViewModel = hiltViewModel()
    val realtimeViewModel: RealtimeViewModel = hiltViewModel()
    val session by authViewModel.session.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(Unit) {
        realtimeViewModel.messages.collect { message ->
            snackbarHostState.showSnackbar(message)
        }
    }

    LaunchedEffect(session?.user?.role) {
        val target = session?.user?.role?.homeRoute() ?: Routes.Login
        navController.navigate(target) {
            popUpTo(navController.graph.findStartDestination().id) { inclusive = true }
            launchSingleTop = true
        }
    }

    androidx.compose.material3.Scaffold(
        snackbarHost = { SnackbarHost(snackbarHostState) },
    ) { _ ->
        NavHost(navController = navController, startDestination = Routes.Login) {
            composable(Routes.Login) {
                LoginScreen(viewModel = authViewModel)
            }
            composable(Routes.StudentDashboard) {
                StudentDashboardScreen(
                    onOpenTasks = { navController.navigate(Routes.StudentTasks) },
                    onOpenStore = { navController.navigate(Routes.StudentStore) },
                    onLogout = { authViewModel.logout() },
                )
            }
            composable(Routes.StudentTasks) {
                StudentTasksScreen(onBack = { navController.popBackStack() })
            }
            composable(Routes.StudentStore) {
                StudentStoreScreen(onBack = { navController.popBackStack() })
            }
            composable(Routes.TeacherToday) {
                TeacherTodayScreen(onLogout = { authViewModel.logout() })
            }
            composable(Routes.AdminDashboard) {
                AdminDashboardScreen(onLogout = { authViewModel.logout() })
            }
            composable(Routes.ParentDashboard) {
                ParentDashboardScreen(onLogout = { authViewModel.logout() })
            }
            composable(Routes.SuperDashboard) {
                SuperAdminDashboardScreen(onLogout = { authViewModel.logout() })
            }
        }
    }
}
