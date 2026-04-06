package zhihu.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import zhihu.dto.ApiResponse;
import zhihu.dto.LoginRequest;
import zhihu.dto.RegisterRequest;
import zhihu.model.User;
import zhihu.service.UserService;

import javax.servlet.http.HttpSession;
import javax.validation.Valid;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@Tag(name = "认证接口", description = "用户注册、登录、登出等认证相关接口")
public class AuthController {

    @Autowired
    private UserService userService;

    @Operation(summary = "用户注册", description = "注册新用户账号")
    @PostMapping("/register")
    public ApiResponse<User> register(@Valid @RequestBody RegisterRequest request) {
        User user = userService.register(request.getPhoneOrEmail(), request.getPassword());
        return ApiResponse.success("注册成功", user);
    }

    @Operation(summary = "用户登录", description = "用户登录并创建会话")
    @PostMapping("/login")
    public ApiResponse<User> login(@Valid @RequestBody LoginRequest request, HttpSession session) {
        User user = userService.login(request.getPhoneOrEmail(), request.getPassword());
        session.setAttribute("user", user);
        log.info("User logged in, session ID: {}", session.getId());
        return ApiResponse.success("登录成功", user);
    }

    @Operation(summary = "获取当前用户", description = "获取当前登录用户信息")
    @GetMapping("/currentUser")
    public ApiResponse<User> getCurrentUser(HttpSession session) {
        User user = (User) session.getAttribute("user");
        if (user != null) {
            return ApiResponse.success(user);
        } else {
            return ApiResponse.error("未登录");
        }
    }

    @Operation(summary = "用户登出", description = "用户登出并销毁会话")
    @PostMapping("/logout")
    public ApiResponse<Void> logout(HttpSession session) {
        session.invalidate();
        log.info("User logged out");
        return ApiResponse.success("登出成功", null);
    }
}
