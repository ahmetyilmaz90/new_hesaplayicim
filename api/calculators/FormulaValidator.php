<?php

/**
 * Güvenli formül doğrulayıcı (PHP tarafı).
 *
 * formulaSecurity.js'teki gramerin birebir aynısını uygular — sadece
 * SÖZDİZİMİ doğrulaması yapar, hesaplama yapmaz (hesaplama zaten
 * client-side'da evaluateFormula() ile yapılıyor). Amacı: biri frontend'i
 * atlayıp doğrudan bu endpoint'e istek atarsa, kötü niyetli bir formülün
 * veritabanına hiç yazılmamasını sağlamak.
 */

class FormulaValidationException extends Exception {}

final class FormulaValidator
{
    private const ALLOWED_FUNCTIONS = [
        'factorial', 'sqrt', 'pow', 'abs', 'round', 'floor', 'ceil', 'log',
        'toplam', 'ortalama', 'varyans', 'sapma', 'enkucuk', 'enbuyuk', 'say', 'medyan',
    ];

    private const ALLOWED_CONSTANTS = ['pi'];

    /** @var array<int, array{type:string, value:mixed}> */
    private array $tokens = [];
    private int $pos = 0;
    /** @var string[] */
    private array $declaredVars;

    /**
     * @param string[] $declaredVars Hesaplayıcının tanımlı değişken adları
     * @throws FormulaValidationException Formül geçersizse
     */
    public static function validate(string $formula, array $declaredVars): void
    {
        $validator = new self($formula, $declaredVars);
        $validator->run();
    }

    private function __construct(string $formula, array $declaredVars)
    {
        $this->tokens = $this->tokenize($formula);
        $this->declaredVars = $declaredVars;
    }

    private function tokenize(string $formula): array
    {
        $tokens = [];
        $pos = 0;
        $len = strlen($formula);

        while ($pos < $len) {
            if (preg_match('/\G\s+/', $formula, $m, 0, $pos)) {
                $pos += strlen($m[0]);
                continue;
            }
            if ($pos >= $len) {
                break;
            }

            if (preg_match('/\G\d+(\.\d+)?/', $formula, $m, 0, $pos)) {
                $tokens[] = ['type' => 'num', 'value' => (float) $m[0]];
                $pos += strlen($m[0]);
                continue;
            }

            if (preg_match('/\G[a-zA-Z_][a-zA-Z0-9_]*/', $formula, $m, 0, $pos)) {
                $tokens[] = ['type' => 'ident', 'value' => $m[0]];
                $pos += strlen($m[0]);
                continue;
            }

            if (preg_match('#\G[+\-*/^(),]#', $formula, $m, 0, $pos)) {
                $tokens[] = ['type' => 'op', 'value' => $m[0]];
                $pos += strlen($m[0]);
                continue;
            }

            throw new FormulaValidationException(
                'Formülde izin verilmeyen karakter: "' . $formula[$pos] . '"'
            );
        }

        return $tokens;
    }

    private function run(): void
    {
        $this->parseExpression();
        if ($this->pos !== count($this->tokens)) {
            $extra = $this->tokens[$this->pos]['value'] ?? '';
            throw new FormulaValidationException(
                'Formülde fazladan/anlaşılamayan ifade: "' . $extra . '"'
            );
        }
    }

    private function peek(): ?array
    {
        return $this->tokens[$this->pos] ?? null;
    }

    private function next(): ?array
    {
        $t = $this->tokens[$this->pos] ?? null;
        $this->pos++;
        return $t;
    }

    private function expectOp(string $op): void
    {
        $t = $this->next();
        if (!$t || $t['type'] !== 'op' || $t['value'] !== $op) {
            throw new FormulaValidationException('Formül hatalı: "' . $op . '" bekleniyordu.');
        }
    }

    private function parseExpression(): void
    {
        $this->parseTerm();
        while (($t = $this->peek()) && $t['type'] === 'op' && in_array($t['value'], ['+', '-'], true)) {
            $this->next();
            $this->parseTerm();
        }
    }

    private function parseTerm(): void
    {
        $this->parsePower();
        while (($t = $this->peek()) && $t['type'] === 'op' && in_array($t['value'], ['*', '/'], true)) {
            $this->next();
            $this->parsePower();
        }
    }

    private function parsePower(): void
    {
        $this->parseUnary();
        $t = $this->peek();
        if ($t && $t['type'] === 'op' && $t['value'] === '^') {
            $this->next();
            $this->parsePower(); // sağdan sola birleşir
        }
    }

    private function parseUnary(): void
    {
        $t = $this->peek();
        if ($t && $t['type'] === 'op' && $t['value'] === '-') {
            $this->next();
            $this->parseUnary();
            return;
        }
        $this->parsePrimary();
    }

    private function parsePrimary(): void
    {
        $t = $this->next();
        if (!$t) {
            throw new FormulaValidationException('Formül eksik veya beklenmedik şekilde bitiyor.');
        }

        if ($t['type'] === 'num') {
            return;
        }

        if ($t['type'] === 'ident') {
            $peeked = $this->peek();

            // Fonksiyon çağrısı: isim(...)
            if ($peeked && $peeked['type'] === 'op' && $peeked['value'] === '(') {
                $this->next(); // '('
                $close = $this->peek();
                if (!($close && $close['type'] === 'op' && $close['value'] === ')')) {
                    $this->parseExpression();
                    while (($t2 = $this->peek()) && $t2['type'] === 'op' && $t2['value'] === ',') {
                        $this->next();
                        $this->parseExpression();
                    }
                }
                $this->expectOp(')');

                if (!in_array($t['value'], self::ALLOWED_FUNCTIONS, true)) {
                    throw new FormulaValidationException('Bilinmeyen fonksiyon: "' . $t['value'] . '"');
                }
                return;
            }

            // Değişken veya sabit
            if (!in_array($t['value'], $this->declaredVars, true)
                && !in_array($t['value'], self::ALLOWED_CONSTANTS, true)
            ) {
                throw new FormulaValidationException('Bilinmeyen değişken: "' . $t['value'] . '"');
            }
            return;
        }

        if ($t['type'] === 'op' && $t['value'] === '(') {
            $this->parseExpression();
            $this->expectOp(')');
            return;
        }

        throw new FormulaValidationException('Formülde beklenmedik ifade: "' . $t['value'] . '"');
    }
}