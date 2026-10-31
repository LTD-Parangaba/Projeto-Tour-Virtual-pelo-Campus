module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 🟡 Alertas consultivos (Nível 1 = Warning: orienta o desenvolvedor mas NÃO bloqueia o commit)
    'type-enum': [
      1,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],
    'type-case': [1, 'always', 'lower-case'],
    'scope-case': [0],
    'subject-case': [0],
    'subject-full-stop': [1, 'never', '.'],
    'subject-max-length': [1, 'always', 120],

    // 🔴 Bloqueios essenciais (Nível 2 = Error: bloqueia commits vazios ou sem sentido como 'ok')
    'type-empty': [2, 'never'],
    'subject-empty': [2, 'never'],
    'subject-min-length': [2, 'always', 6],
  },
};
