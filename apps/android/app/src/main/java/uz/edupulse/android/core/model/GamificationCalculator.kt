package uz.edupulse.android.core.model

data class LevelConfig(
    val level: Int,
    val name: String,
    val minCoins: Int,
    val color: String,
    val icon: String,
    val description: String,
)

data class LevelProgress(
    val current: LevelConfig,
    val next: LevelConfig?,
    val progress: Float,
    val coinsToNext: Int,
)

val DefaultLevels = listOf(
    LevelConfig(1, "Bronze", 0, "#B87333", "bronze", "Boshlovchi"),
    LevelConfig(2, "Silver", 100, "#94A3B8", "silver", "Tirishqoq"),
    LevelConfig(3, "Gold", 300, "#C89018", "gold", "Yetuk"),
    LevelConfig(4, "Platinum", 600, "#5B8A8A", "platinum", "Mahoratli"),
    LevelConfig(5, "Diamond", 1200, "#2C8AA8", "diamond", "Mutaxassis"),
    LevelConfig(6, "Legend", 2000, "#7C3AED", "legend", "Afsona"),
)

fun calculateLevel(totalCoins: Int, levels: List<LevelConfig> = DefaultLevels): LevelProgress {
    require(levels.isNotEmpty()) { "levels must not be empty" }
    var current = levels.first()
    var next = levels.getOrNull(1)

    levels.forEachIndexed { index, level ->
        if (totalCoins >= level.minCoins) {
            current = level
            next = levels.getOrNull(index + 1)
        }
    }

    val progress = next?.let {
        ((totalCoins - current.minCoins).toFloat() / (it.minCoins - current.minCoins) * 100f)
            .coerceIn(0f, 100f)
    } ?: 100f

    return LevelProgress(
        current = current,
        next = next,
        progress = progress,
        coinsToNext = next?.let { (it.minCoins - totalCoins).coerceAtLeast(0) } ?: 0,
    )
}
