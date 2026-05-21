package uz.edupulse.android.core.designsystem

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

val Forest = Color(0xFF0D6E54)
val ForestDark = Color(0xFF084735)
val CoinGold = Color(0xFFC89018)
val Burnished = Color(0xFFA37414)
val Vellum = Color(0xFFF5EFE4)
val Ink = Color(0xFF1C1917)
val MutedInk = Color(0xFF6B6258)
val Danger = Color(0xFFB42318)

private val LightColors: ColorScheme = lightColorScheme(
    primary = Forest,
    onPrimary = Color.White,
    secondary = CoinGold,
    onSecondary = Ink,
    background = Vellum,
    onBackground = Ink,
    surface = Color(0xFFFFFBF4),
    onSurface = Ink,
    error = Danger,
)

private val DarkColors: ColorScheme = darkColorScheme(
    primary = Color(0xFF35B894),
    onPrimary = Color(0xFF002117),
    secondary = CoinGold,
    background = Color(0xFF12100D),
    surface = Color(0xFF1C1917),
    onSurface = Color(0xFFF8F1E7),
)

@Composable
fun EduPulseTheme(
    darkTheme: Boolean = false,
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = MaterialTheme.typography.copy(
            headlineLarge = MaterialTheme.typography.headlineLarge.copy(
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.Black,
            ),
            titleLarge = MaterialTheme.typography.titleLarge.copy(
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.Bold,
            ),
            labelLarge = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.SemiBold),
        ),
        content = content,
    )
}

@Composable
fun EduSurface(content: @Composable () -> Unit) {
    Surface(
        modifier = Modifier.background(Vellum),
        color = MaterialTheme.colorScheme.background,
        content = content,
    )
}

@Composable
fun MetricCard(
    title: String,
    value: String,
    modifier: Modifier = Modifier,
    accent: Color = Forest,
) {
    Card(
        modifier = modifier,
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(8.dp),
    ) {
        Column(Modifier.padding(16.dp)) {
            Text(title, color = MutedInk, fontSize = 12.sp)
            Spacer(Modifier.height(6.dp))
            Text(value, color = accent, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black)
        }
    }
}

@Composable
fun CoinPill(amount: Int, coinName: String = "EduCoin", modifier: Modifier = Modifier) {
    Row(
        modifier = modifier
            .clip(RoundedCornerShape(999.dp))
            .background(Brush.horizontalGradient(listOf(CoinGold, Color(0xFFF4D27A))))
            .padding(horizontal = 14.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Box(Modifier.size(18.dp).clip(CircleShape).background(Burnished))
        Text("$amount $coinName", color = Ink, fontWeight = FontWeight.Black)
    }
}

@Composable
fun LevelShield(level: Int, name: String, progress: Float, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(8.dp),
        colors = CardDefaults.cardColors(containerColor = ForestDark),
    ) {
        Row(
            Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Canvas(Modifier.size(74.dp)) {
                val shield = Path().apply {
                    moveTo(size.width / 2f, 0f)
                    lineTo(size.width, size.height * 0.25f)
                    lineTo(size.width * 0.82f, size.height * 0.82f)
                    lineTo(size.width / 2f, size.height)
                    lineTo(size.width * 0.18f, size.height * 0.82f)
                    lineTo(0f, size.height * 0.25f)
                    close()
                }
                drawPath(shield, Color(0xFF164D3D))
                drawPath(shield, CoinGold, style = Stroke(width = 4.dp.toPx()))
                drawCircle(CoinGold, radius = 12.dp.toPx(), center = Offset(size.width / 2f, size.height * 0.48f))
            }
            Column(Modifier.weight(1f)) {
                Text("Level $level", color = CoinGold, fontWeight = FontWeight.Black)
                Text(name, color = Color.White, style = MaterialTheme.typography.titleLarge)
                Spacer(Modifier.height(10.dp))
                Canvas(Modifier.fillMaxWidth().height(8.dp)) {
                    drawRoundRect(Color(0xFF2B6B59), size = Size(size.width, size.height))
                    drawRoundRect(CoinGold, size = Size(size.width * progress.coerceIn(0f, 1f), size.height))
                }
            }
        }
    }
}

@Composable
fun PrimaryAction(label: String, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true) {
    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier,
        colors = ButtonDefaults.buttonColors(containerColor = Forest),
        shape = RoundedCornerShape(8.dp),
    ) {
        Text(label)
    }
}
