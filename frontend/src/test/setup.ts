import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/react'

// Pages and templates load their code when they are first shown. The tests compile that code on the spot,
// which can take longer than the usual second, above all on a busy computer.
configure({ asyncUtilTimeout: 5000 })
