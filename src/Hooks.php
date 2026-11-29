<?php

namespace SimpleMarkdown;

use MediaWiki\Html\Html;
use MediaWiki\Output\OutputPage;
use MediaWiki\Parser\Parser;
use MediaWiki\Parser\ParserOutput;
use MediaWiki\Parser\PPFrame;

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
