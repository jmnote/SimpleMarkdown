<?php

namespace SimpleMarkdown;

use Html;
use OutputPage;
use Parser;
use ParserOutput;
use PPFrame;

class Hooks
{
    private const DATA_KEY = 'simple-markdown';

    public static function onParserFirstCallInit(Parser $parser)
    {
        $parser->setHook('markdown', [self::class, 'renderMarkdown']);

        return true;
    }

    public static function onOutputPageParserOutput(OutputPage $out, ParserOutput $parserOutput)
    {
        if ($parserOutput->getExtensionData(self::DATA_KEY)) {
            $out->addModules(['ext.simpleMarkdown']);
        }

        return true;
    }

    public static function renderMarkdown($input, array $args, Parser $parser, PPFrame $frame)
    {
        $source = (string) $input;

        if (trim($source) === '') {
            return '';
        }

        $parser->getOutput()->setExtensionData(self::DATA_KEY, true);

        $attributes = [
            'class' => self::buildClassName($args),
            'data-simple-markdown' => '1',
        ];

        if (isset($args['align']) && in_array($args['align'], ['left', 'center', 'right'], true)) {
            $attributes['data-align'] = $args['align'];
        }

        return [
            Html::element('div', $attributes, $source),
            'markerType' => 'nowiki',
        ];
    }

    private static function buildClassName(array $args)
    {
        $classes = ['simple-markdown'];

        if (isset($args['class']) && $args['class'] !== '') {
            $classes[] = trim((string) $args['class']);
        }

        return implode(' ', $classes);
    }
}
