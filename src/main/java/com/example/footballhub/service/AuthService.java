package com.example.footballhub.service;

import com.example.footballhub.auth.JwtService;
import com.example.footballhub.dto.AppUser;
import com.example.footballhub.dto.AuthRequest;
import com.example.footballhub.dto.AuthResponse;
import com.example.footballhub.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.regex.Pattern;

@Service
public class AuthService {
    // ユーザー名：3〜20文字の英数字と _
    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[A-Za-z0-9_]{3,20}$");
    private static final int MIN_PASSWORD_LENGTH = 8;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // 新規登録（登録後は自動でログイン状態にする）
    public AuthResponse register(AuthRequest request) {
        validateUsername(request.username());
        validatePassword(request.password());

        if (userRepository.findByUsername(request.username()) != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "そのユーザー名は既に使われています");
        }

        userRepository.insert(request.username(), passwordEncoder.encode(request.password()));

        return new AuthResponse(jwtService.generateToken(request.username()), request.username());
    }

    // ログイン
    public AuthResponse login(AuthRequest request) {
        if (request.username() == null || request.password() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "ユーザー名またはパスワードが違います");
        }

        AppUser user = userRepository.findByUsername(request.username());

        // ユーザーが無い場合と、パスワードが違う場合で、同じメッセージを返す
        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "ユーザー名またはパスワードが違います");
        }

        return new AuthResponse(jwtService.generateToken(user.getUsername()), user.getUsername());
    }

    private void validateUsername(String username) {
        if (username == null || !USERNAME_PATTERN.matcher(username).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "ユーザー名は3〜20文字の英数字と _ で入力してください");
        }
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < MIN_PASSWORD_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "パスワードは8文字以上で入力してください");
        }
    }
}
