package uz.edupulse.android.core.realtime

import io.socket.client.IO
import io.socket.client.Socket
import javax.inject.Inject
import javax.inject.Singleton
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.serialization.decodeFromString
import kotlinx.serialization.json.Json
import uz.edupulse.android.BuildConfig
import uz.edupulse.android.core.auth.TokenStore
import uz.edupulse.android.core.model.NotificationEventDto
import uz.edupulse.android.core.model.RealTimeEvent

@Singleton
class SocketManager @Inject constructor(
    private val tokenStore: TokenStore,
    private val json: Json,
) {
    private var socket: Socket? = null
    private val _events = MutableSharedFlow<RealTimeEvent>(extraBufferCapacity = 64)
    val events: SharedFlow<RealTimeEvent> = _events.asSharedFlow()

    fun connect() {
        val token = tokenStore.blockingAccessToken() ?: return
        disconnect()

        val opts = IO.Options().apply {
            auth = mapOf("token" to token)
            transports = arrayOf("websocket")
            reconnection = true
        }

        socket = IO.socket(BuildConfig.WS_URL, opts).also { s ->
            s.on("coin:received") { args -> decode<RealTimeEvent.CoinReceived>(args)?.also { _events.tryEmit(it) } }
            s.on("level:up") { args -> decode<RealTimeEvent.LevelUp>(args)?.also { _events.tryEmit(it) } }
            s.on("badge:earned") { args -> decode<RealTimeEvent.BadgeEarned>(args)?.also { _events.tryEmit(it) } }
            s.on("task:submitted") { args -> decode<RealTimeEvent.TaskSubmitted>(args)?.also { _events.tryEmit(it) } }
            s.on("notification:new") { args ->
                decode<NotificationEventDto>(args)?.let { _events.tryEmit(RealTimeEvent.NotificationNew(it)) }
            }
            s.connect()
        }
    }

    fun disconnect() {
        socket?.off()
        socket?.disconnect()
        socket = null
    }

    private inline fun <reified T> decode(args: Array<Any>): T? =
        runCatching {
            val raw = args.firstOrNull()?.toString().orEmpty()
            json.decodeFromString<T>(raw)
        }.getOrNull()
}
