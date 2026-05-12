import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import React from 'react';

describe('Smoke Test', () => {
  it('should render correctly and verify testing library works', () => {
    render(<div data-testid="smoke">Hello World</div>);
    const element = screen.getByTestId('smoke');
    expect(element).toBeInTheDocument();
  });
});
